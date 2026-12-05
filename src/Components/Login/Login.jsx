import { use, useEffect, useState } from "react";
import "./Login.css"

function Login(){
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")

    const storedUsername = localStorage.getItem("username");
    const storedPassword = localStorage.getItem("password");

    if (!storedUsername || !storedPassword){ //Delete the entries from devtools to test this
        window.location.href="/registration";
    } 

    function loginSubmit(event){

        event.preventDefault();

        

        if (password == "" || username == ""){
            alert("FILL IN BOTH FIELDS BEFORE SUBMITTING");
            return
        } 

        if (username == storedUsername && password == storedPassword){
            window.location.href="/game";

        }
        else{
            alert("WRONG CREDENTIALS")
        }
    }

    return(
        <>
            <form onSubmit={loginSubmit}> {/*Javascript automatically sends the event as argument to the loginSumbit function*/} 
                <label>Username</label><br />
                <input type="text" value={username} onChange={(event) => {setUsername(event.target.value)}}></input><br />
                <label>Password</label><br />
                <input type="password" value={password} onChange={(event) => {setPassword(event.target.value)}}></input><br />
                <button type="submit">Login</button>

            </form>
        </>
    )
}

export default Login;
