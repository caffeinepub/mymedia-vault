import { Toaster } from "@/components/ui/sonner";
import { useQueryClient } from "@tanstack/react-query";
import ProfileSetup from "./components/ProfileSetup";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "./hooks/useQueries";
import LibraryPage from "./pages/LibraryPage";
import LoginPage from "./pages/LoginPage";

function AppContent() {
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const isAuthenticated = !!identity;

  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched,
  } = useGetCallerUserProfile();

  const showProfileSetup =
    isAuthenticated && !profileLoading && isFetched && userProfile === null;

  const handleProfileSaved = () => {
    queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
  };

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="grain-overlay min-h-screen">
      <LibraryPage userName={userProfile?.name} />
      {showProfileSetup && <ProfileSetup onSaved={handleProfileSaved} />}
    </div>
  );
}

export default function App() {
  return (
    <>
      <AppContent />
      <Toaster />
    </>
  );
}
