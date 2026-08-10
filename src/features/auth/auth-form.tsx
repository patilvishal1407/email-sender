"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn, UserPlus } from "lucide-react";
import { loginSchema, signupSchema, type LoginInput, type SignupInput } from "@/features/auth/auth.validation";
import { useToast } from "@/components/app/toast-provider";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

type Props = { mode: "login" | "signup" };

export function AuthForm({ mode }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const isSignup = mode === "signup";
  const form = useForm<LoginInput | SignupInput>({
    resolver: zodResolver(isSignup ? signupSchema : loginSchema),
    defaultValues: isSignup ? { name: "", email: "", password: "" } : { email: "", password: "" }
  });

  async function submit(values: LoginInput | SignupInput) {
    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });
    const result = await response.json();

    if (!response.ok || !result.ok) {
      toast({ title: isSignup ? "Signup failed" : "Login failed", description: result.message, variant: "destructive" });
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(submit)}>
      {isSignup ? (
        <FormField label="Name" error={"name" in form.formState.errors ? form.formState.errors.name?.message : undefined}>
          <Input {...form.register("name" as const)} />
        </FormField>
      ) : null}
      <FormField label="Email" error={form.formState.errors.email?.message}>
        <Input type="email" autoComplete="email" {...form.register("email")} />
      </FormField>
      <FormField label="Password" error={form.formState.errors.password?.message}>
        <Input type="password" autoComplete={isSignup ? "new-password" : "current-password"} {...form.register("password")} />
      </FormField>
      <Button type="submit" className="w-full">
        {isSignup ? <UserPlus className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
        {isSignup ? "Create Account" : "Log In"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {isSignup ? "Already have an account?" : "Need an account?"}{" "}
        <Link className="font-medium text-primary" href={isSignup ? "/login" : "/signup"}>
          {isSignup ? "Log in" : "Sign up"}
        </Link>
      </p>
    </form>
  );
}
