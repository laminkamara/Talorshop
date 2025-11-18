import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string, role: 'customer' | 'admin') => Promise<void>;
  register: (name: string, email: string, password: string, phone: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (userData: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
    
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      // Handle token refresh errors
      if (event === 'TOKEN_REFRESHED' && !session) {
        console.log('Token refresh failed, signing out');
        setUser(null);
        return;
      }

      if (session?.user) {
        try {
          await fetchUserProfile(session.user.id);
        } catch (error: any) {
          // If profile fetch fails due to auth issues, clear session
          if (error?.message?.includes('Invalid Refresh Token') || error?.message?.includes('Refresh Token Not Found')) {
            await supabase.auth.signOut();
            setUser(null);
          }
        }
      } else {
        setUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const checkAuthStatus = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      // Handle invalid refresh token error
      if (error) {
        if (error.message?.includes('Invalid Refresh Token') || error.message?.includes('Refresh Token Not Found')) {
          console.log('Invalid refresh token, clearing session');
          // Clear invalid session
          await supabase.auth.signOut();
          setUser(null);
          return;
        }
        throw error;
      }

      if (session?.user) {
        await fetchUserProfile(session.user.id);
      }
    } catch (error: any) {
      console.error('Error checking auth status:', error);
      // If it's a refresh token error, clear the session
      if (error?.message?.includes('Invalid Refresh Token') || error?.message?.includes('Refresh Token Not Found')) {
        await supabase.auth.signOut();
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;

      if (data) {
        setUser({
          id: data.id,
          name: data.name,
          email: data.email,
          phone: data.phone,
          role: data.role,
          profile_image_url: data.profile_image_url,
          address: data.address,
          is_active: data.is_active,
          created_at: data.created_at,
          updated_at: data.updated_at,
        });
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  };

  const login = async (email: string, password: string, role: 'customer' | 'admin') => {
    try {
      // Sign in with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        // Provide user-friendly error messages
        let errorMessage = 'Login failed. Please check your credentials.';
        if (authError.message.includes('Invalid login credentials')) {
          errorMessage = 'Invalid email or password. Please try again.';
        } else if (authError.message.includes('Email not confirmed')) {
          errorMessage = 'Please confirm your email address before logging in.';
        } else if (authError.message.includes('User not found')) {
          errorMessage = 'No account found with this email address.';
        }
        throw new Error(errorMessage);
      }

      if (!authData.user) {
        throw new Error('Login failed: No user returned');
      }

      // Fetch user profile from users table
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (userError) {
        // If user doesn't exist in users table, create one
        const { error: insertError } = await supabase
          .from('users')
          .insert({
            id: authData.user.id,
            email: authData.user.email || email,
            name: authData.user.email?.split('@')[0] || 'User',
            role: role,
          });

        if (insertError) {
          console.error('Error creating user profile:', insertError);
          throw new Error('Failed to create user profile. Please contact support.');
        }

        // Fetch the newly created user
        const { data: newUser, error: fetchError } = await supabase
          .from('users')
          .select('*')
          .eq('id', authData.user.id)
          .single();

        if (fetchError) {
          console.error('Error fetching new user profile:', fetchError);
          throw new Error('Failed to fetch user profile. Please try again.');
        }

        setUser({
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          role: newUser.role,
          profile_image_url: newUser.profile_image_url,
          address: newUser.address,
          is_active: newUser.is_active,
          created_at: newUser.created_at,
          updated_at: newUser.updated_at,
        });
      } else {
        // Check if user is active
        if (!userData.is_active) {
          await supabase.auth.signOut();
          throw new Error('Your account has been deactivated. Please contact support.');
        }

        // Verify role matches (if specified)
        if (role && userData.role !== role) {
          await supabase.auth.signOut();
          throw new Error(`Access denied. This account is a ${userData.role}, not ${role}.`);
        }

        setUser({
          id: userData.id,
          name: userData.name,
          email: userData.email,
          phone: userData.phone,
          role: userData.role,
          profile_image_url: userData.profile_image_url,
          address: userData.address,
          is_active: userData.is_active,
          created_at: userData.created_at,
          updated_at: userData.updated_at,
        });
      }
    } catch (error: any) {
      console.error('Login error:', error);
      // Re-throw the error with the message (already formatted above)
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string, phone: string) => {
    try {
      // Sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            phone,
            role: 'customer',
          },
        },
      });

      if (authError) throw authError;

      if (!authData.user) {
        throw new Error('Registration failed: No user returned');
      }

      // Create user profile in users table
      const { data: userData, error: userError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email,
          name,
          phone,
          role: 'customer',
        })
        .select()
        .single();

      if (userError) throw userError;

      setUser({
        id: userData.id,
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        role: userData.role,
        profile_image_url: userData.profile_image_url,
        address: userData.address,
        is_active: userData.is_active,
        created_at: userData.created_at,
        updated_at: userData.updated_at,
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      throw new Error(error.message || 'Registration failed. Please try again.');
    }
  };

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
      throw error;
    }
  };

  const updateProfile = async (userData: Partial<User>) => {
    try {
      if (!user) {
        throw new Error('No user logged in');
      }

      const { data, error } = await supabase
        .from('users')
        .update({
          name: userData.name,
          phone: userData.phone,
          profile_image_url: userData.profile_image_url,
          address: userData.address,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)
        .select()
        .single();

      if (error) throw error;

      setUser({
        ...user,
        ...data,
      });
    } catch (error: any) {
      console.error('Profile update error:', error);
      throw new Error(error.message || 'Profile update failed');
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
