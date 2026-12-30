import { z } from "zod";

export const userSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
});

export const usersSchema = z.array(userSchema);

export type UserType = z.infer<typeof userSchema>;

export const userFormSchema = z.object({
  name: z.string().trim().min(1, "이름을 입력해 주세요."),
  email: z.string().trim().pipe(z.email("올바른 이메일을 입력해 주세요.")),
});

export type UserFormType = z.infer<typeof userFormSchema>;
