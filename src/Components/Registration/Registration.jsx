import { use, useEffect, useState } from "react";
import "./Registration.css"

function Registration(){
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")

    function register(event){
        event.preventDefault(); //By default sumbitting a form refreshses the page which prevents the redirection to login. Adding this makes the browser redirect to /login on submit but it only worked when i didn't fill in any credentails because i didn't have a parameter for the event argument which prevented the .preventDefault() method because i used it on a event that didn't exist.


        if (password == "" || username == ""){
            alert("FILL IN BOTH FIELDS BEFORE SUBMITTING");
            return
        } 

        localStorage.setItem("username", username);
        localStorage.setItem("password", password);
        window.location.href="/login";


    }

    return(
        <>
            <form onSubmit={register}> {/*The event is automatically passed in to the onsubmit function as an argument so i don't need to set event as argument*/} 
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
