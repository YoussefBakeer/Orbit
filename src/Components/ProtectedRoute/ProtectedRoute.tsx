import React, { useContext } from 'react'
import { AuthContext } from '../../Context/AuthContext';
import {Login} from '../../Pages/Login/Login'
import { Navigate, useNavigate } from 'react-router-dom';
export default function ProtectedRoute(props) {
      const {token} = useContext(AuthContext);
      let x = useNavigate();
  if(!token) {
    return <Navigate to={"/Login"} />;
  }
  
  return (
    <div>
      {props.children}
    </div>
  )
}
