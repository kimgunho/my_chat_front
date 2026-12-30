import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import {
  Alert,
  Box,
  Button,
  Container,
  List,
  ListItem,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { getUsers, createUser, updateUser, deleteUser } from "@/services/users";

import {
  userFormSchema,
  type UserFormType,
  type UserType,
} from "@/schemas/user.schema";

const Users = () => {
  const [users, setUsers] = useState<UserType[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<UserFormType>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: "",
      email: "",
    },
  });

  const isBusy = isLoading || isSubmitting || isDeleting;

  useEffect(() => {
    let isActive = true;

    const loadUsers = async () => {
      try {
        const data = await getUsers();

        if (isActive) {
          setUsers(data);
        }
      } catch {
        if (isActive) {
          setErrorMessage("고객 조회에 실패했습니다.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadUsers();

    return () => {
      isActive = false;
    };
  }, []);

  const resetForm = () => {
    setEditingId(null);
    reset({ name: "", email: "" });
  };

  const onSubmit = async (data: UserFormType) => {
    setErrorMessage("");

    try {
      if (editingId === null) {
        const user = await createUser(data);

        setUsers((prev) => [...prev, user]);
      } else {
        const user = await updateUser(editingId, data);

        setUsers((prev) =>
          prev.map((item) => (item.id === user.id ? user : item))
        );
      }

      resetForm();
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409) {
        setErrorMessage("이미 등록된 이메일입니다.");
        return;
      }

      setErrorMessage("고객 저장에 실패했습니다.");
    }
  };

  const onEdit = (user: UserType) => {
    setEditingId(user.id);

    reset({
      name: user.name,
      email: user.email,
    });
  };

  const onDelete = async (id: number) => {
    if (!window.confirm("고객을 삭제하시겠습니까?")) {
      return;
    }

    setIsDeleting(true);
    setErrorMessage("");

    try {
      await deleteUser(id);

      setUsers((prev) => prev.filter((user) => user.id !== id));

      if (editingId === id) {
        resetForm();
      }
    } catch {
      setErrorMessage("고객 삭제에 실패했습니다.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        고객 관리
      </Typography>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack spacing={2}>
          <Controller
            name="name"
            control={control}
            render={({ field: { ref, ...field }, fieldState }) => (
              <TextField
                {...field}
                inputRef={ref}
                label="이름"
                disabled={isBusy}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                fullWidth
              />
            )}
          />

          <Controller
            name="email"
            control={control}
            render={({ field: { ref, ...field }, fieldState }) => (
              <TextField
                {...field}
                inputRef={ref}
                label="이메일"
                disabled={isBusy}
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
                fullWidth
              />
            )}
          />

          <Button type="submit" variant="contained" disabled={isBusy}>
            {editingId === null ? "고객 등록" : "고객 수정"}
          </Button>

          {editingId !== null && (
            <Button onClick={resetForm} disabled={isBusy}>
              수정 취소
            </Button>
          )}
        </Stack>
      </Box>

      <List sx={{ mt: 3 }}>
        {isLoading && <Typography>불러오는 중...</Typography>}

        {users.map((user) => (
          <ListItem key={user.id} divider>
            <ListItemText primary={user.name} secondary={user.email} />

            <Stack direction="row" spacing={1}>
              <Button onClick={() => onEdit(user)} disabled={isBusy}>
                수정
              </Button>

              <Button
                color="error"
                onClick={() => onDelete(user.id)}
                disabled={isBusy}
              >
                삭제
              </Button>
            </Stack>
          </ListItem>
        ))}
      </List>
    </Container>
  );
};

export default Users;
