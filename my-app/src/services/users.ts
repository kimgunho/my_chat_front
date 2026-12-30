import { api } from "@/services/axios";
import {
  userSchema,
  usersSchema,
  type UserFormType,
} from "@/schemas/user.schema";

export const getUsers = async () => {
  const { data } = await api.get<unknown>("/users");

  return usersSchema.parse(data);
};

export const createUser = async (body: UserFormType) => {
  const { data } = await api.post<unknown>("/users", body);

  return userSchema.parse(data);
};

export const updateUser = async (id: number, body: UserFormType) => {
  const { data } = await api.put<unknown>(`/users/${id}`, body);

  return userSchema.parse(data);
};

export const deleteUser = async (id: number) => {
  await api.delete(`/users/${id}`);
};
