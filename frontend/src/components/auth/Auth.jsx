import React, { useState } from "react";
import "../../css/auth/Auth.css";
import {useDispatch, useSelector} from "react-redux";
import {clearError, logout} from "../../redux/slices/authSlice.js";
import {closeAuthModal, openAuthModal} from "../../redux/slices/uiSlices.js";
import Signup from "./Signup.jsx";
import Login from "./Login.jsx";
import Modal from "../common/Modal.jsx";

const Auth = () => {

  const dispatch = useDispatch();
  const  {isAuthenticated} = useSelector((state) => state.auth);
  const {authModalOpen, authMode} = useSelector((state) => state.ui);

  return (
    <>
      <div className="auth-container">
        {!isAuthenticated ? (
          <>
            <button className="auth-btn signup" onClick={()=> {
              dispatch(clearError());
              dispatch(openAuthModal("signup"));
            }}>Signup</button>
            <button className="auth-btn login" onClick={()=>{
              dispatch(clearError());
              dispatch(openAuthModal("login"));
            }}>Login</button>
          </>
        ) : (
          <>
            <button className="auth-btn logout" onClick={()=>{
              dispatch(logout())
            }}>Logout</button>
          </>
        ) }
    </div>

        {authModalOpen && (<Modal onClose={()=>{ dispatch(closeAuthModal()); dispatch(clearError());}}>
          {authMode === "signup" && <Signup />}
          {(authMode === "login" || authMode === "forgot") && <Login />}
        </Modal>)}
    </>
  );
};

export default Auth;
