import {Person} from "@gravity-ui/icons";
import {Avatar, AvatarGroup} from "@heroui/react";
import { Select, ListBox } from "@heroui/react";
import { Controller, useForm } from "react-hook-form";
import * as zod from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { TailSpin } from "react-loader-spinner";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";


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

export default function Signup() {
  
  const navigate = useNavigate();

  let schema = zod.object({
    name: zod.string().min(4, "Please enter your full name.").max(50, "Name must be at most 50 characters"),
    username: zod.string().min(5, "Please enter a username."),
    email: zod.email("Invalid email address").regex(/[^@ \t\r\n]+@[^@ \t\r\n]+\.[^@ \t\r\n]+/, "Invalid email address"),
    dateOfBirth: zod.coerce.date("Invalid date of birth"),
    gender: zod.string().refine((value) => ["male", "female", "other"].includes(value),"Gender is required"),
    password: zod.string().regex(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$/,"Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character").min(6, "Password must be at least 6 characters"),
    rePassword: zod.string().regex(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$/,
      "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character"
    ).min(6, "Password must be at least 6 characters"),
  }).refine((data) => data.password === data.rePassword, {
    message: "Passwords do not match", path: ["rePassword"],
  });
  type SignupFormData = zod.input<typeof schema>;
  
  const {  handleSubmit , register , control, formState : { errors , isSubmitting } } = useForm<SignupFormData>({
    
    resolver: zodResolver(schema),
    defaultValues: {
      
      name: "",
      username: "",
      email: "",
      dateOfBirth: "",
      gender: "",
      password: "",
      rePassword: ""
    }
  })
  
  


async function myHandleSubmit(values: SignupFormData) {
  try {
    const { data } = await axios.post(
      "https://route-posts.routemisr.com/users/signup",
      values
    );

    console.log(data);

    toast.success("Account created successfully! 🎉");

    navigate("/Login", { replace: true });

  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;

      if (status === 400 || status === 409) {
        const message = error.response?.data?.message;

        toast.error(
          typeof message === "string"
            ? message
            : "Email or username already exists."
        );
      } else if (!error.response) {
        toast.error("Network error. Check your internet connection.");
      } else {
        toast.error("Unable to create account. Please try again.");
      }
    } else {
      toast.error("Something went wrong. Please try again.");
    }
  }
}



const total = 12;

  return (
    <>
    <div className='w-full min-h-screen flex flex-col md:flex-row'>
        <div className='w-full md:w-1/2 bg-[#211B49] min-h-[500px] md:min-h-screen'>
        <div className='flex flex-col  items-start p-10'>
            <span className='font-dm relative  text-white text-[30px] font-extrabold text-center ml-15 after:bg-[#5B3EF2] after:w-[46px] after:h-[46px] after:absolute after:content-[""] after:left-[-60px] after:top-0 after:rounded-[14px] before:bg-white before:w-[19.5px] before:h-[19.5px] before:absolute before:content-[""] before:left-[-47px] before:z-10 before:top-3 before:rounded-full '>orbit</span>
            <p className='text-[#8AF1DC] relative text-start mt-10 font-dm bg-[#3A326C] p-2.5 pl-5 rounded-3xl text-[11px] font-bold w-[232px] before:bg-[#14B8A6] before:w-[7px] before:h-[7px] before:absolute before:content-[""] before:left-7 before:z-10 before:bottom-26 before:rounded-full'>A PLACE TO BELONG</p>
            <h1 className='font-dm text-start text-white text-[38px] md:text-[42px] lg:text-[54px] font-extrabold leading-tight md:leading-[1.2] lg:leading-16 mt-10'>Your people. <br/> Your moments. <br/> Your space.</h1>
            <p className='text-[#C4C5DF] text-start mt-5 font-dm text-[15px] md:text-[16px] lg:text-[18px] w-full max-w-[495px]'>Share what matters, discover new voices, and keep your favourite conversations close.</p>
          <div className="flex flex-col items-start mt-8 bg-[#342E63] p-5 rounded-[14px] w-full max-w-[460px]">

  <div className="inline-flex items-center gap-2.5 rounded-full py-1 pr-3 pl-1">
    <AvatarGroup
      aria-label="Assignees"
      className="[--avatar-group-overlap:0.7rem] [--avatar-group-seam:2px]"
      overlap="clip"
      role="group"
      size="sm"
    >
      {assignees.map((user) => (
        <Avatar key={user.id}>
          <Avatar.Image alt={user.name} src={user.image} />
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

      <AvatarGroup.Count>+3</AvatarGroup.Count>
    </AvatarGroup>
  </div>

  <p className="text-white text-start mt-6 font-dm w-full text-[14px] sm:text-[15px] font-medium">
    Join 40K+ people sharing every day
  </p>

</div>
        </div>
         
         
        </div>
        <div className='w-full md:w-1/2 bg-slate-200'>

              <div className=' h-full bg-white w-full  flex flex-col justify-center items-center'>
                  <h2 className="text-[34px] font-extrabold font-dm text-[#14213D]">Create your account</h2>
                  <p className="text-[14px] font-medium font-dm text-[#66748B]">Meet your people. It takes less than a minute.</p>
                  <form className="w-full max-w-[616px] px-5 sm:px-8 lg:px-0" onSubmit={handleSubmit(myHandleSubmit)}>
                    <div className="mt-4 mb-4 flex flex-col">
                      <label htmlFor="name" className=" text-[14px] font-dm font-semibold text-[#14213D]">
                        Full Name
                      </label>
                      <input
                        type="text"
                        id="name"
                         {...register("name")}
                        
                        className="mt-1 pt-4 pb-4 p-2.5 w-full text-[14px] text-[#9AA6B6] font-dm border border-[#DFE5EE] rounded-[11px] shadow-sm focus:outline-none focus:ring-blue-500 focus:border-[#5B3EF2]"
                        placeholder="Enter your full name"
                      />
                       {errors.name && ( <p className="text-red-500 text-sm ">  {errors.name.message} </p>)}
                    </div>
                    <div className="mb-4 flex flex-col">
                      <label htmlFor="username" className=" text-[14px] font-dm font-semibold text-[#14213D]">
                        Username
                      </label>
                      <input
                        type="text"
                        id="username"
                        {...register("username")}
                        className="mt-1 pt-4 pb-4  p-2.5 w-full text-[14px] text-[#9AA6B6] font-dm border border-[#DFE5EE] rounded-[11px] shadow-sm focus:outline-none focus:ring-blue-500 focus:border-[#5B3EF2]"
                        placeholder="Enter your username"
                        />
                        {errors.username && ( <p className="text-red-500 text-sm ">  {errors.username.message} </p>)}
                    </div>
                    <div className="mb-4 flex flex-col">
                      <label htmlFor="email" className=" text-[14px] font-dm font-semibold text-[#14213D]">
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="email"
                        {...register("email")}
                        className="mt-1 pt-4 pb-4  p-2.5 w-full text-[14px] text-[#9AA6B6] font-dm border border-[#DFE5EE] rounded-[11px] shadow-sm focus:outline-none focus:ring-blue-500 focus:border-[#5B3EF2]"
                        placeholder="Enter your email address"
                        />
                        {errors.email && ( <p className="text-red-500 text-sm ">  {errors.email.message} </p>)}
                    </div>
                  <div className="mb-4 flex flex-col sm:flex-row gap-2.5">

  <div className="flex-1">
    <label
      htmlFor="dateOfBirth"
      className="text-[14px] font-dm font-semibold text-[#14213D]"
    >
      Date of Birth
    </label>

    <input
      type="date"
      id="dateOfBirth"
      {...register("dateOfBirth")}
      className="mt-1 pt-4 pb-4 p-2.5 w-full text-[14px] text-[#9AA6B6] font-dm border border-[#DFE5EE] rounded-[11px] shadow-sm focus:outline-none focus:ring-blue-500 focus:border-[#5B3EF2]"
    />
  </div>

  <div className="flex-1">
    <Controller
      name="gender"
      control={control}
      render={({ field }) => (
        <Select
          selectedKey={field.value}
          onSelectionChange={field.onChange}
        >
          <Select.Trigger
            className="mt-1 sm:mt-7 pt-4 pb-4 p-2.5 w-full text-[14px] text-[#9AA6B6] font-dm border border-[#DFE5EE] rounded-[11px] shadow-sm focus:outline-none focus:ring-blue-500 focus:border-[#5B3EF2]"
          >
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>

          <Select.Popover>
            <ListBox>
              <ListBox.Item id="male">Male</ListBox.Item>
              <ListBox.Item id="female">Female</ListBox.Item>
              <ListBox.Item id="other">Other</ListBox.Item>
            </ListBox>
          </Select.Popover>
        </Select>
      )}
    />
  </div>

</div>
                  
                 <div className="mb-4 flex flex-col sm:flex-row gap-2.5">

  <div className="flex-1">
    <label
      htmlFor="password"
      className="text-[14px] font-dm font-semibold text-[#14213D]"
    >
      Create Password
    </label>

    <input
      type="password"
      id="password"
      {...register("password")}
      className="mt-1 pt-4 pb-4 p-2.5 w-full border border-[#DFE5EE] rounded-[11px] shadow-sm focus:outline-none focus:ring-blue-500 focus:border-[#5B3EF2]"
      placeholder="Create a password"
    />

    {errors.password && (
      <p className="text-red-500 text-sm">
        {errors.password.message}
      </p>
    )}
  </div>

  <div className="flex-1">
    <label
      htmlFor="repeatPassword"
      className="text-[14px] font-dm font-semibold text-[#14213D]"
    >
      Confirm Password
    </label>

    <input
      type="password"
      id="repeatPassword"
      {...register("rePassword")}
      className="mt-1 pt-4 pb-4 p-2.5 w-full border border-[#DFE5EE] rounded-[11px] shadow-sm focus:outline-none focus:ring-blue-500 focus:border-[#5B3EF2]"
      placeholder="Confirm your password"
    />

    {errors.rePassword && (
      <p className="text-red-500 text-sm">
        {errors.rePassword.message}
      </p>
    )}
  </div>

</div>

                    
<button
  type="submit"
  disabled={isSubmitting}
  className="flex w-full items-center justify-center gap-2 bg-[#5B3EF2] text-white py-2 px-4 rounded-[11px] hover:bg-[#14B8A6]/90 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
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


                    <p className="text-center text-[14px] text-[#14213D] font-dm font-medium mt-2">
                      Already have an account?  <a href="/login" className="text-[#5B3EF2] hover:underline">Log in</a>
                    </p>

                  </form>
              </div>

        </div>
    </div>
    </>
  )
}
