import { useEffect, useState } from "react";
import axios from "axios";

const Tasks = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:3000/api/tasks')
      .then(res => setData(res.data))
  }, []);

  return (
    <div>{JSON.stringify(data)}</div>
  );
};

export default Tasks;