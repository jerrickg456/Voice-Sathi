// client/src/contexts/UserProfileContext.tsx

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { UserProfile, InsertUserProfile } from '@shared/schema';

// Define the shape of our context data
interface UserProfileContextType {
  userProfile: UserProfile | null;
  isLoadingProfile: boolean;
  isUpdatingProfile: boolean;
  updateProfile: (data: Partial<InsertUserProfile>) => Promise<UserProfile | undefined>;
  profileError: Error | null;
}

// Create the context with a default value
const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);

// A placeholder user ID for now. In a real app, this would come from authentication.
// For now, we'll use a fixed ID or generate one if none exists in local storage.
const USER_PROFILE_ID_KEY = 'voiceSathi_user_profile_id';

function getOrCreateUserId(): string {
  let userId = localStorage.getItem(USER_PROFILE_ID_KEY);
  if (!userId) {
    // Generate a simple UUID-like string for demonstration
    userId = 'user-' + Math.random().toString(36).substring(2, 15);
    localStorage.setItem(USER_PROFILE_ID_KEY, userId);
  }
  return userId;
}

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const userId = getOrCreateUserId();

  // Fetch the user profile on component mount
  const { data: userProfile, isLoading: isLoadingProfile, error: profileError } = useQuery<UserProfile, Error>({
    queryKey: ['userProfile', userId],
    queryFn: async () => {
      const response = await fetch(`/api/profile/${userId}`);
      if (!response.ok) {
        // If profile not found (404), return undefined so we can create it
        if (response.status === 404) {
          return undefined;
        }
        throw new Error('Failed to fetch user profile');
      }
      return response.json();
    },
    staleTime: Infinity, // Keep profile data fresh unless explicitly invalidated
  });

  // Mutation to create/update user profile
  const { mutateAsync: updateProfileMutation, isPending: isUpdatingProfile } = useMutation<
    UserProfile,
    Error,
    Partial<InsertUserProfile>
  >({
    mutationFn: async (data) => {
      let response;
      if (userProfile?.id) { // If profile already exists, patch it
        response = await fetch(`/api/profile/${userProfile.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
      } else { // If profile doesn't exist, create it
        response = await fetch('/api/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, id: userId }), // Pass the pre-generated userId
        });
      }

      if (!response.ok) {
        throw new Error('Failed to save user profile');
      }
      return response.json();
    },
    onSuccess: (updatedProfile) => {
      // Invalidate and refetch the profile to ensure UI is up-to-date
      queryClient.setQueryData(['userProfile', userId], updatedProfile);
      queryClient.invalidateQueries({ queryKey: ['userProfile', userId] });
    },
    onError: (error) => {
      console.error("Error updating profile:", error);
    }
  });

  // Public update function for the context
  const updateProfile = useCallback(async (data: Partial<InsertUserProfile>) => {
    try {
      const result = await updateProfileMutation(data);
      return result;
    } catch (e) {
      // Error is already logged by mutation's onError
      return undefined;
    }
  }, [updateProfileMutation]);


  return (
    <UserProfileContext.Provider value={{ userProfile, isLoadingProfile, isUpdatingProfile, updateProfile, profileError }}>
      {children}
    </UserProfileContext.Provider>
  );
}

// Custom hook to easily use the context in other components
export function useUserProfile() {
  const context = useContext(UserProfileContext);
  if (context === undefined) {
    throw new Error('useUserProfile must be used within a UserProfileProvider');
  }
  return context;
}