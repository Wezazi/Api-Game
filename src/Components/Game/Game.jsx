import { use, useEffect, useState } from "react";
import "./Game.css"

function Game(){
    const storedUsername = localStorage.getItem("username");
    const storedPassword = localStorage.getItem("password");

    if (!storedUsername || !storedPassword){ //Delete the entries from devtools to test this
        window.location.href="/registration";
    }


    return(
        <>
            <h2>Hello, this is the Game page</h2>
        </>
    )
}

export default Game;
