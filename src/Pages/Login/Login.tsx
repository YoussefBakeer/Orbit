import { Person } from "@gravity-ui/icons";
import { Avatar, AvatarGroup } from "@heroui/react";
import { useForm } from "react-hook-form";

import * as zod from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import axios from "axios";

import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useContext } from "react";
import { AuthContext } from "../../Context/AuthContext";

import { TailSpin } from "react-loader-spinner";
import toast from "react-hot-toast";

// Validation Schema
const schema = zod.object({
  username: zod
    .string()
    .trim()
    .min(1, "Enter your username."),

  password: zod
    .string()
    .min(1, "Enter your password."),
});

type LoginFormData = zod.infer<typeof schema>;

export default function Login() {
  const auth = useContext(AuthContext);

  const navigate = useNavigate();
  const location = useLocation();

  const {
    handleSubmit,
    register,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(schema),

    defaultValues: {
      username: location.state?.username || "",
      password: "",
    },
  });

  // =====================================
  // LOGIN API
  // =====================================

  async function myHandleSubmit(values: LoginFormData) {
    if (!auth) {
      toast.error("Authentication is unavailable.");
      return;
    }

    try {
      const response = await axios.post(
        "https://route-posts.routemisr.com/users/signin",
        {
          username: values.username.trim(),
          password: values.password,
        }
      );

      const token = response.data?.data?.token;

      if (typeof token !== "string" || !token) {
        toast.error("Login failed. Token not received.");
        return;
      }

      // Save Token
      auth.addDataToken(token);

      toast.success("Logged in successfully! 🎉");

      // Redirect To Home
      navigate("/Home", {
        replace: true,
      });

    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message;

        console.log(
          "Login Status:",
          error.response?.status
        );

        console.log("Login Error:", message);

        if (!error.response) {
          toast.error(
            "Network error. Check your internet connection."
          );
        } else {
          toast.error(
            typeof message === "string"
              ? message
              : "Unable to log in. Please try again."
          );
        }
      } else {
        toast.error(
          "Something went wrong. Please try again."
        );
      }
    }
  }

  const inputClassName =
    "mt-2 w-full min-w-0 rounded-[11px] border border-[#DFE5EE] px-4 py-3.5 text-[14px] text-[#14213D] placeholder:text-[#9AA6B6] font-dm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[#5B3EF2]/20 focus:border-[#5B3EF2] disabled:opacity-60";

  return (
    <div className="flex min-h-dvh w-full flex-col bg-white font-dm md:flex-row">

      {/* =====================================
          LEFT SIDE - BRANDING
      ===================================== */}

      <div className="w-full bg-[#211B49] md:min-h-screen md:w-1/2">

        <div className="flex flex-col items-start p-6 sm:p-8 lg:p-10">

          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-3"
          >
            <span className="relative flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#5B3EF2]">

              <span className="h-5 w-5 rounded-full bg-white" />

              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />

            </span>

            <span className="text-[30px] font-extrabold text-white">
              orbit
            </span>

          </Link>

          {/* Badge */}
          <p className="mt-6 flex items-center gap-2 rounded-full bg-[#3A326C] px-4 py-2.5 text-[10px] font-bold text-[#8AF1DC] sm:mt-10 sm:px-5 sm:text-[11px]">

            <span className="h-[7px] w-[7px] rounded-full bg-[#14B8A6]" />

            A PLACE TO BELONG

          </p>

          {/* Heading */}
          <h1 className="mt-6 text-[30px] font-extrabold leading-tight text-white sm:text-[38px] md:mt-10 md:text-[42px] lg:text-[54px]">

            Your people.
            <br />

            Your moments.
            <br />

            Your space.

          </h1>

          {/* Description */}
          <p className="mt-4 w-full max-w-[495px] text-[13px] leading-6 text-[#C4C5DF] sm:text-[15px] md:mt-5 md:text-base lg:text-[18px]">

            Share what matters, discover new voices,
            and keep your favourite conversations close.

          </p>

          {/* Community Card */}
          <div className="mt-8 hidden w-full max-w-[460px] flex-col items-start rounded-[14px] bg-[#342E63] p-5 md:flex">

            <AvatarGroup
              aria-label="Community members"
              className="[--avatar-group-overlap:0.7rem] [--avatar-group-seam:2px]"
              overlap="clip"
              role="group"
              size="sm"
            >

              <Avatar>
                <Avatar.Fallback>
                  <Person className="size-4 shrink-0" />
                </Avatar.Fallback>
              </Avatar>

              <AvatarGroup.Count>
                +3
              </AvatarGroup.Count>

            </AvatarGroup>

            <p className="mt-5 text-[14px] font-medium text-white sm:text-[15px]">

              Connect with people and share your moments.

            </p>

          </div>

        </div>

      </div>

      {/* =====================================
          RIGHT SIDE - LOGIN FORM
      ===================================== */}

      <div className="flex w-full items-center justify-center bg-white px-5 py-8 sm:px-8 sm:py-12 md:w-1/2">

        <div className="w-full max-w-[480px]">

          <h2 className="text-[28px] font-extrabold text-[#14213D] sm:text-[34px]">
            Welcome back
          </h2>

          <p className="mt-2 text-[13px] font-medium text-[#66748B] sm:text-[14px]">
            Log in to reconnect with your people.
          </p>

          <form
            className="mt-6 w-full sm:mt-8"
            onSubmit={handleSubmit(myHandleSubmit)}
            noValidate
          >

            {/* Username */}
            <div className="mb-5 flex flex-col">

              <label
                htmlFor="username"
                className="text-[14px] font-semibold text-[#14213D]"
              >
                Username
              </label>

              <input
                type="text"
                id="username"
                {...register("username")}
                autoComplete="username"
                autoCapitalize="none"
                disabled={isSubmitting}
                aria-invalid={!!errors.username}
                className={inputClassName}
                placeholder="Enter your username"
              />

              {errors.username && (
                <p className="mt-1.5 text-xs text-red-500 sm:text-sm">
                  {errors.username.message}
                </p>
              )}

            </div>

            {/* Password */}
            <div className="mb-6 flex flex-col">

              <label
                htmlFor="password"
                className="text-[14px] font-semibold text-[#14213D]"
              >
                Password
              </label>

              <input
                type="password"
                id="password"
                {...register("password")}
                autoComplete="current-password"
                disabled={isSubmitting}
                aria-invalid={!!errors.password}
                className={inputClassName}
                placeholder="Enter your password"
              />

              {errors.password && (
                <p className="mt-1.5 text-xs text-red-500 sm:text-sm">
                  {errors.password.message}
                </p>
              )}

            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#5B3EF2] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4830D6] disabled:cursor-not-allowed disabled:opacity-70"
            >

              {isSubmitting ? (
                <>
                  <TailSpin
                    visible={true}
                    height="20"
                    width="20"
                    color="#FFFFFF"
                    ariaLabel="loading"
                  />

                  Logging in...
                </>
              ) : (
                "Login"
              )}

            </button>

            {/* Signup Link */}
            <p className="mt-5 text-center text-[13px] font-medium text-[#14213D] sm:text-[14px]">

              Don’t have an account?{" "}

              <Link
                to="/SignUp"
                className="font-semibold text-[#5B3EF2] hover:underline"
              >
                Sign up
              </Link>

            </p>

          </form>

        </div>

      </div>

    </div>
  );
}