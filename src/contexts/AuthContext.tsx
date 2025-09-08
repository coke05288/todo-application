import React, { createContext, useContext, useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase, UserProfile } from '../lib/supabase'

interface AuthContextType {
  user: User | null
  userProfile: UserProfile | null
  session: Session | null
  loading: boolean
  profileLoaded: boolean
  signUp: (email: string, password: string, nickname: string) => Promise<{ error: any }>
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<UserProfile>) => Promise<{ error: any }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [profileLoaded, setProfileLoaded] = useState(false)

  useEffect(() => {
    let mounted = true

    const initialize = async () => {
      try {
        // 초기 세션 확인
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!mounted) return
        
        console.log('Initial session:', session?.user?.email)
        
        setSession(session)
        setUser(session?.user ?? null)
        
        if (session?.user) {
          await fetchUserProfile(session.user.id)
          // fetchUserProfile 함수가 이미 setProfileLoaded(true)를 호출함
        } else {
          setUserProfile(null)
          setProfileLoaded(true)
        }
        
        setLoading(false)
      } catch (error) {
        console.error('Error getting initial session:', error)
        if (mounted) {
          setUserProfile(null)
          setProfileLoaded(true)
          setLoading(false)
        }
      }
    }

    initialize()

    // 인증 상태 변경 리스너
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return
      
      console.log('Auth state change:', event, session?.user?.email)
      
      setSession(session)
      setUser(session?.user ?? null)
      
      if (session?.user) {
        await fetchUserProfile(session.user.id)
      } else {
        setUserProfile(null)
        setProfileLoaded(true)
      }
      
      // 인증 상태 변경 완료 시 로딩 상태 해제  
      setLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const fetchUserProfile = async (userId: string) => {
    try {
      console.log('Fetching profile for user:', userId)
      setProfileLoaded(false)
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (!error && data) {
        console.log('Profile found:', data.nickname)
        setUserProfile(data)
        setProfileLoaded(true)
        return
      }
      
      if (error?.code === 'PGRST116') {
        console.log('Profile not found, creating new profile')
        // 프로필이 존재하지 않는 경우, 사용자 정보로 프로필 생성
        const { data: userData } = await supabase.auth.getUser()
        if (userData.user) {
          const nickname = userData.user.user_metadata?.nickname || 
                          userData.user.email?.split('@')[0] || 
                          '사용자'
          
          const { data: newProfile, error: createError } = await supabase
            .from('profiles')
            .upsert([
              {
                id: userId,
                email: userData.user.email,
                nickname,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              }
            ])
            .select()
            .single()

          if (!createError && newProfile) {
            console.log('New profile created:', newProfile.nickname)
            setUserProfile(newProfile)
          } else {
            console.error('Error creating profile:', createError)
            // 프로필 생성 실패해도 로딩 완료 처리
            setUserProfile(null)
          }
        }
      } else {
        console.error('Error fetching profile:', error)
        // 프로필 가져오기 실패해도 로딩 완료 처리
        setUserProfile(null)
      }
      
      setProfileLoaded(true)
    } catch (error) {
      console.error('Error in fetchUserProfile:', error)
      setUserProfile(null)
      setProfileLoaded(true)
    }
  }

  const signUp = async (email: string, password: string, nickname: string) => {
    try {
      // 1. 닉네임 중복 확인
      const { data: existingProfile, error: profileCheckError } = await supabase
        .from('profiles')
        .select('nickname')
        .eq('nickname', nickname)
        .single()

      if (existingProfile && !profileCheckError) {
        return { error: { message: '이미 사용 중인 닉네임입니다.' } }
      }

      // 2. 회원가입 시도
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nickname
          }
        }
      })

      // 3. 인증 에러 처리
      if (error) {
        if (error.message.includes('User already registered')) {
          return { error: { message: '이미 가입된 이메일입니다.' } }
        }
        if (error.message.includes('Password should be at least')) {
          return { error: { message: '비밀번호는 6자 이상이어야 합니다.' } }
        }
        if (error.message.includes('Invalid email')) {
          return { error: { message: '올바른 이메일 형식이 아닙니다.' } }
        }
        return { error: { message: error.message } }
      }

      // 4. 사용자가 생성되었지만 이미 존재하는 경우 처리
      if (data.user && !data.user.email_confirmed_at && data.user.identities?.length === 0) {
        return { error: { message: '이미 가입된 이메일입니다. 이메일 인증을 완료해주세요.' } }
      }

      // 5. 회원가입이 성공했고 이메일 확인이 필요한 경우
      if (data.user && !data.user.email_confirmed_at) {
        return { error: null }
      }

      // 6. 이메일 확인이 완료된 경우 프로필 생성
      if (data.user && data.user.email_confirmed_at) {
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert([
            {
              id: data.user.id,
              email: data.user.email,
              nickname,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
          ])
          .select()

        if (profileError) {
          console.error('Profile creation error:', profileError)
        }
      }

      return { error: null }
    } catch (error: any) {
      console.error('SignUp error:', error)
      return { error: { message: '회원가입 중 오류가 발생했습니다. 다시 시도해주세요.' } }
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      return { error }
    } catch (error) {
      return { error }
    }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      throw error
    }
  }

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return { error: new Error('No user logged in') }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id)

      if (!error) {
        setUserProfile(prev => prev ? { ...prev, ...updates } : null)
      }

      return { error }
    } catch (error) {
      return { error }
    }
  }

  const value = {
    user,
    userProfile,
    session,
    loading,
    profileLoaded,
    signUp,
    signIn,
    signOut,
    updateProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}