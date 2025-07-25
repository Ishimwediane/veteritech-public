"use client";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";

const GoogleCallbackPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, user } = useAuth();

  useEffect(() => {
    const token = searchParams.get("token");
    const userStr = searchParams.get("user");
    let userObj = null;
    try {
      userObj = userStr ? JSON.parse(decodeURIComponent(userStr)) : null;
    } catch (e) {
      userObj = null;
    }

    if (token && userObj) {
      login(userObj, token);
    } else {
      router.replace("/login?error=google");
    }
    // eslint-disable-next-line
  }, [searchParams, login, router]);

  useEffect(() => {
    if (user) {
      switch (user.role) {
        case "farmer":
          router.replace("/farmer/dashboard");
          break;
        case "veterinarian":
          router.replace("/veterinarian/dashboard");
          break;
        case "admin":
          router.replace("/adminDashboard/admin");
          break;
        default:
          router.replace("/dashboard");
      }
    }
  }, [user, router]);

  return <div>Logging you in with Google...</div>;
};

export default GoogleCallbackPage; 