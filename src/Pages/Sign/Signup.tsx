import { Person } from "@gravity-ui/icons";

import {
  Avatar,
  AvatarGroup,
  Select,
  ListBox,
} from "@heroui/react";

import {
  Controller,
  useForm,
} from "react-hook-form";

import * as zod from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import axios from "axios";

import { TailSpin } from "react-loader-spinner";
import toast from "react-hot-toast";

import {
  Link,
  useNavigate,
} from "react-router-dom";

// Community Members
const assignees = [
  {
    id: 1,
    image: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/blue.jpg",
    name: "John Doe",
  },
  {
    id: 2,
    image: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/green.jpg",
    name: "Kate Wilson",
  },
  {
    id: 3,
    image: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg",
    name: "Emily Chen",
  },
] as const;

// =====================================
// VALIDATION SCHEMA
// =====================================

const schema = zod
  .object({
    name: zod
      .string()
      .trim()
      .min(4, "Please enter your full name.")
      .max(50, "Name must be at most 50 characters."),

    username: zod
      .string()
      .trim()
      .min(5, "Username must contain at least 5 characters."),

    email: zod
      .string()
      .trim()
      .email("Invalid email address."),

    dateOfBirth: zod
      .string()
      .min(1, "Date of birth is required.")
      .refine(
        (value) =>
          !Number.isNaN(new Date(value).getTime()),
        "Invalid date of birth."
      )
      .refine(
        (value) => new Date(value) <= new Date(),
        "Date of birth cannot be in the future."
      ),

    gender: zod
      .string()
      .refine(
        (value) =>
          ["male", "female", "other"].includes(value),
        "Gender is required."
      ),

    password: zod
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(
        /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[#?!@$%^&*\-]).{8,}$/,
        "Password must contain uppercase, lowercase, number and special character."
      ),

    rePassword: zod
      .string()
      .min(1, "Please confirm your password."),
  })

  .refine(
    (data) => data.password === data.rePassword,
    {
      message: "Passwords do not match.",
      path: ["rePassword"],
    }
  );

type SignupFormData = zod.infer<typeof schema>;

export default function Signup() {
  const navigate = useNavigate();

  const {
    handleSubmit,
    register,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(schema),

    defaultValues: {
      name: "",
      username: "",
      email: "",
      dateOfBirth: "",
      gender: "",
      password: "",
      rePassword: "",
    },
  });

  // =====================================
  // SIGNUP API
  // =====================================

  async function myHandleSubmit(
    values: SignupFormData
  ) {
    try {
      const response = await axios.post(
        "https://route-posts.routemisr.com/users/signup",
        {
          name: values.name.trim(),
          username: values.username.trim(),
          email: values.email.trim(),
          dateOfBirth: new Date(
            values.dateOfBirth
          ).toISOString(),
          gender: values.gender,
          password: values.password,
          rePassword: values.rePassword,
        }
      );

      console.log(
        "Signup Status:",
        response.status
      );

      toast.success(
        "Account created successfully! 🎉"
      );

      // Redirect To Login With Username
      navigate("/Login", {
        replace: true,

        state: {
          username: values.username.trim(),
        },
      });

    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message;

        console.log(
          "Signup Status:",
          error.response?.status
        );

        console.log("Signup Error:", message);

        if (!error.response) {
          toast.error(
            "Network error. Check your internet connection."
          );
        } else {
          toast.error(
            typeof message === "string"
              ? message
              : "Unable to create account. Please try again."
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
    "mt-1.5 w-full min-w-0 rounded-[11px] border border-[#DFE5EE] bg-white px-3.5 py-3 text-[14px] text-[#14213D] shadow-sm outline-none transition-colors placeholder:text-[#9AA6B6] focus:border-[#5B3EF2] focus:ring-2 focus:ring-[#5B3EF2]/20 disabled:opacity-60 sm:py-3.5";

  const labelClassName =
    "text-[13px] font-semibold text-[#14213D] sm:text-[14px]";

  const errorClassName =
    "mt-1.5 text-xs leading-5 text-red-500";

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

              {assignees.map((user) => (
                <Avatar key={user.id}>

                  <Avatar.Image
                    alt={user.name}
                    src={user.image}
                  />

                  <Avatar.Fallback>
                    {user.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </Avatar.Fallback>

                </Avatar>
              ))}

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
          RIGHT SIDE - SIGNUP FORM
      ===================================== */}

      <div className="flex w-full items-center justify-center bg-white px-5 py-8 sm:px-8 sm:py-10 md:w-1/2 lg:px-10">

        <div className="w-full max-w-[540px]">

          {/* Heading */}
          <h2 className="text-[26px] font-extrabold leading-tight text-[#14213D] sm:text-[34px]">

            Create your account

          </h2>

          <p className="mt-2 text-[13px] font-medium text-[#66748B] sm:text-[14px]">

            Meet your people. It takes less than a minute.

          </p>

          <form
            className="mt-6 w-full space-y-4"
            onSubmit={handleSubmit(myHandleSubmit)}
            noValidate
          >

            {/* Full Name */}
            <div className="flex min-w-0 flex-col">

              <label
                htmlFor="name"
                className={labelClassName}
              >
                Full Name
              </label>

              <input
                type="text"
                id="name"
                {...register("name")}
                autoComplete="name"
                disabled={isSubmitting}
                className={inputClassName}
                placeholder="Enter your full name"
              />

              {errors.name && (
                <p className={errorClassName}>
                  {errors.name.message}
                </p>
              )}

            </div>

            {/* Username */}
            <div className="flex min-w-0 flex-col">

              <label
                htmlFor="username"
                className={labelClassName}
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
                className={inputClassName}
                placeholder="Enter your username"
              />

              {errors.username && (
                <p className={errorClassName}>
                  {errors.username.message}
                </p>
              )}

            </div>

            {/* Email */}
            <div className="flex min-w-0 flex-col">

              <label
                htmlFor="email"
                className={labelClassName}
              >
                Email Address
              </label>

              <input
                type="email"
                id="email"
                {...register("email")}
                autoComplete="email"
                disabled={isSubmitting}
                className={inputClassName}
                placeholder="Enter your email address"
              />

              {errors.email && (
                <p className={errorClassName}>
                  {errors.email.message}
                </p>
              )}

            </div>

            {/* Date Of Birth & Gender */}
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">

              {/* Date Of Birth */}
              <div className="flex min-w-0 flex-col">

                <label
                  htmlFor="dateOfBirth"
                  className={labelClassName}
                >
                  Date of Birth
                </label>

                <input
                  type="date"
                  id="dateOfBirth"
                  {...register("dateOfBirth")}
                  disabled={isSubmitting}
                  className={inputClassName}
                />

                {errors.dateOfBirth && (
                  <p className={errorClassName}>
                    {errors.dateOfBirth.message}
                  </p>
                )}

              </div>

              {/* Gender */}
              <div className="flex min-w-0 flex-col">

                <span className={labelClassName}>
                  Gender
                </span>

                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <Select
                      aria-label="Gender"
                      selectedKey={field.value}
                      onSelectionChange={field.onChange}
                      isDisabled={isSubmitting}
                    >

                      <Select.Trigger
                        className={inputClassName}
                      >

                        <Select.Value />

                        <Select.Indicator />

                      </Select.Trigger>

                      <Select.Popover>

                        <ListBox>

                          <ListBox.Item id="male">
                            Male
                          </ListBox.Item>

                          <ListBox.Item id="female">
                            Female
                          </ListBox.Item>

                          <ListBox.Item id="other">
                            Other
                          </ListBox.Item>

                        </ListBox>

                      </Select.Popover>

                    </Select>
                  )}
                />

                {errors.gender && (
                  <p className={errorClassName}>
                    {errors.gender.message}
                  </p>
                )}

              </div>

            </div>

            {/* Passwords */}
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">

              {/* Password */}
              <div className="flex min-w-0 flex-col">

                <label
                  htmlFor="password"
                  className={labelClassName}
                >
                  Create Password
                </label>

                <input
                  type="password"
                  id="password"
                  {...register("password")}
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  className={inputClassName}
                  placeholder="Create a password"
                />

                {errors.password && (
                  <p className={errorClassName}>
                    {errors.password.message}
                  </p>
                )}

              </div>

              {/* Confirm Password */}
              <div className="flex min-w-0 flex-col">

                <label
                  htmlFor="rePassword"
                  className={labelClassName}
                >
                  Confirm Password
                </label>

                <input
                  type="password"
                  id="rePassword"
                  {...register("rePassword")}
                  autoComplete="new-password"
                  disabled={isSubmitting}
                  className={inputClassName}
                  placeholder="Confirm your password"
                />

                {errors.rePassword && (
                  <p className={errorClassName}>
                    {errors.rePassword.message}
                  </p>
                )}

              </div>

            </div>

            {/* Create Account Button */}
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

                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}

            </button>

            {/* Login Link */}
            <p className="pt-1 text-center text-[13px] font-medium text-[#14213D] sm:text-[14px]">

              Already have an account?{" "}

              <Link
                to="/Login"
                className="font-semibold text-[#5B3EF2] hover:underline"
              >

                Log in

              </Link>

            </p>

          </form>

        </div>

      </div>

    </div>
  );
}