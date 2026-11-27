import { Person } from "@gravity-ui/icons";
import { Avatar, AvatarGroup } from "@heroui/react";
import { useForm } from "react-hook-form";
import * as zod from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../Context/AuthContext";
import { TailSpin } from "react-loader-spinner";
import toast from "react-hot-toast";

const schema = zod.object({
  username: zod.string().trim().min(1, "Enter your username."),
  password: zod.string().min(1, "Enter your password."),
});

type LoginFormData = zod.infer<typeof schema>;

export default function Login() {

    const auth = useContext(AuthContext);
    if (!auth) {
      throw new Error("AuthContext Provider is missing");
    }

    const { addDataToken } = auth;






  const navigate = useNavigate();
 

  const {
    handleSubmit,
    register,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

 

async function myHandleSubmit(values: LoginFormData) {
 

  try {
    const response = await axios.post(
      "https://route-posts.routemisr.com/users/signin",
      values
    );

    const token = response.data?.data?.token;

    if (typeof token !== "string" || !token) {
      toast.error("Login failed. Token not received.");
      return;
    }

    addDataToken(token);

    toast.success("Logged in successfully! 🎉");

    navigate("/Home", { replace: true });

  } catch (error) {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;

    if (status === 400 || status === 401) {
      toast.error("Incorrect username or password.");
    } else if (!error.response) {
      toast.error("Network error. Check your internet connection.");
    } else {
      toast.error("Unable to log in. Please try again.");
    }
  } else {
    toast.error("Something went wrong. Please try again.");
  }
}
}

  const inputClassName =
    "mt-2 w-full rounded-[11px] border border-[#DFE5EE] px-4 py-4 text-[14px] text-[#14213D] placeholder:text-[#9AA6B6] font-dm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#5B3EF2]/20 focus:border-[#5B3EF2]";

  return (
    <div className="w-full min-h-screen flex flex-col md:flex-row">
      <div className="w-full md:w-1/2 bg-[#211B49] min-h-[500px] md:min-h-screen">
        <div className="flex flex-col items-start p-10">
          <span className="font-dm relative text-white text-[30px] font-extrabold ml-[60px] after:bg-[#5B3EF2] after:w-[46px] after:h-[46px] after:absolute after:content-[''] after:left-[-60px] after:top-0 after:rounded-[14px] before:bg-white before:w-[19.5px] before:h-[19.5px] before:absolute before:content-[''] before:left-[-47px] before:z-10 before:top-3 before:rounded-full">
            orbit
          </span>

          <p className="flex items-center gap-2 mt-10 font-dm bg-[#3A326C] px-5 py-2.5 rounded-3xl text-[11px] font-bold text-[#8AF1DC]">
            <span
              aria-hidden="true"
              className="w-[7px] h-[7px] rounded-full bg-[#14B8A6]"
            />
            A PLACE TO BELONG
          </p>

          <h1 className="font-dm text-white text-[38px] md:text-[42px] lg:text-[54px] font-extrabold leading-tight mt-10">
            Your people.
            <br />
            Your moments.
            <br />
            Your space.
          </h1>

          <p className="text-[#C4C5DF] mt-5 font-dm text-[15px] md:text-[16px] lg:text-[18px] w-full max-w-[495px]">
            Share what matters, discover new voices, and keep your favourite
            conversations close.
          </p>

          <div className="flex flex-col items-start mt-8 bg-[#342E63] p-5 rounded-[14px] w-full max-w-[460px]">
            <div className="inline-flex items-center gap-2.5 rounded-full py-1 pr-3 pl-1">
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

                <AvatarGroup.Count>+3</AvatarGroup.Count>
              </AvatarGroup>
            </div>

            <p className="text-white mt-6 font-dm w-full text-[14px] sm:text-[15px] font-medium">
              Join 40K+ people sharing every day
            </p>
          </div>
        </div>
      </div>

      <div className="w-full md:w-1/2 bg-white flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-[480px]">
          <h2 className="text-[34px] font-extrabold font-dm text-[#14213D]">
            Welcome back
          </h2>

          <p className="mt-2 text-[14px] font-medium font-dm text-[#66748B]">
            Log in to reconnect with your people.
          </p>

          <form
            className="mt-8 w-full"
            onSubmit={handleSubmit(myHandleSubmit)}
            noValidate
          >
            <div className="mb-5 flex flex-col">
              <label
                htmlFor="username"
                className="text-[14px] font-dm font-semibold text-[#14213D]"
              >
                Username
              </label>

              <input
                type="text"
                id="username"
                {...register("username")}
                autoComplete="username"
                aria-invalid={!!errors.username}
                aria-describedby={
                  errors.username ? "username-error" : undefined
                }
                className={inputClassName}
                placeholder="Enter your username"
              />

              {errors.username && (
                <p
                  id="username-error"
                  className="mt-1 text-red-500 text-sm"
                >
                  {errors.username.message}
                </p>
              )}
            </div>

            <div className="mb-6 flex flex-col">
              <label
                htmlFor="password"
                className="text-[14px] font-dm font-semibold text-[#14213D]"
              >
                Password
              </label>

              <input
                type="password"
                id="password"
                {...register("password")}
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                aria-describedby={
                  errors.password ? "password-error" : undefined
                }
                className={inputClassName}
                placeholder="Enter your password"
              />

              {errors.password && (
                <p
                  id="password-error"
                  className="mt-1 text-red-500 text-sm"
                >
                  {errors.password.message}
                </p>
              )}
            </div>

        
           
<button
  type="submit"
  disabled={isSubmitting}
  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5B3EF2] px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
>
  {isSubmitting ? (
    <>
      <TailSpin
        visible={true}
        height="20"
        width="20"
        color="#FFFFFF"
      ariaLabel="loading" /> Logging in... </>) : ( "Login" )}
</button>


            <p className="mt-5 text-center text-[14px] text-[#14213D] font-dm font-medium">
              Don’t have an account?{" "}
              <Link
                to="/signup"
                className="text-[#5B3EF2] hover:underline"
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