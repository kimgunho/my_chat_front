import { useEffect, useState } from "react";
import { api } from "./services/axios";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const getUsers = async () => {
      try {
        const res = await api.get("/users");

        console.log(res);
      } catch {
        //
      }
    };

    getUsers();
  }, []);

  return (
    <ul>
      <li>aa</li>
    </ul>
  );
};

export default Users;
