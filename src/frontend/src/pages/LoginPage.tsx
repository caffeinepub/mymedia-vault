import { Button } from "@/components/ui/button";
import { FolderOpen, Image, Loader2, Lock, Video } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
      style={{
        backgroundImage: `url('/assets/generated/vault-bg.dim_1920x1080.jpg')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />

      {/* Decorative floating icons */}
      <motion.div
        className="absolute top-20 left-16 text-primary/10"
        animate={{ y: [0, -12, 0] }}
        transition={{
          duration: 5,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
      >
        <Image size={64} />
      </motion.div>
      <motion.div
        className="absolute bottom-32 right-20 text-primary/10"
        animate={{ y: [0, 10, 0] }}
        transition={{
          duration: 6,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 1,
        }}
      >
        <Video size={80} />
      </motion.div>
      <motion.div
        className="absolute top-40 right-1/4 text-primary/8"
        animate={{ y: [0, -8, 0] }}
        transition={{
          duration: 7,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 2,
        }}
      >
        <FolderOpen size={48} />
      </motion.div>

      <motion.div
        className="relative z-10 flex flex-col items-center gap-8 text-center px-6 max-w-md"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        {/* Logo mark */}
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-glow">
            <Lock size={20} className="text-primary-foreground" />
          </div>
          <span className="font-display text-2xl font-bold tracking-tight">
            MyMedia Vault
          </span>
        </div>

        <div className="space-y-3">
          <h1 className="font-display text-5xl font-bold leading-tight">
            Your memories,
            <br />
            <span className="text-primary">one place.</span>
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            A private vault for all your photos and videos. Secure, fast, and
            entirely yours.
          </p>
        </div>

        <div className="flex gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-primary" />
            Photos
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-primary" />
            Videos
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-primary" />
            Encrypted
          </div>
        </div>

        <Button
          data-ocid="auth.login_button"
          size="lg"
          className="w-full max-w-xs text-base font-semibold shadow-glow hover:shadow-glow transition-shadow"
          onClick={() => login()}
          disabled={isLoggingIn}
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Connecting...
            </>
          ) : (
            "Sign In to Your Vault"
          )}
        </Button>

        <p className="text-xs text-muted-foreground">
          Powered by Internet Identity — no passwords, no tracking.
        </p>
      </motion.div>

      {/* Footer */}
      <div className="absolute bottom-6 text-xs text-muted-foreground z-10">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          caffeine.ai
        </a>
      </div>
    </div>
  );
}
