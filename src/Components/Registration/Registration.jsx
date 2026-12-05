import { use, useEffect, useState } from "react";
import "./Registration.css"

function Registration(){
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")

    function register(){
        localStorage.setItem("username", username);
        localStorage.setItem("password", password);
        window.location.href="/login";


    }

    return(
        <>
            <form onSubmit={register}>
                <label>Username</label><br />
                <input type="text" value={username} onChange={(event) => {setUsername(event.target.value)}}></input><br />
                <label>Password</label><br />
                <input type="password" value={password} onChange={(event) => {setPassword(event.target.value)}}></input><br />
                <button type="submit">Register</button>

            </form>
        </>
    )
}

export default Registration;
