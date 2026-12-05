import { use, useEffect, useState } from "react";
import "./Game.css"

function Game(){
    const storedUsername = localStorage.getItem("username");
    const storedPassword = localStorage.getItem("password");

    if (!storedUsername || !storedPassword){ //Delete the entries from devtools to test this
        window.location.href="/registration";
    }

    //https://www.fbi.gov/wanted/api
    //https://interpol.api.bund.dev/
    //i'm gonna try to implement the fbi api first, if i want to expand later i will add the interpol api too

    const [person, setPerson] = useState(null);
    const [generated, setGenerated] = useState(false);


    async function getData() {
        const url = "https://api.fbi.gov/wanted/v1/list";

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Response status: ${response.status}`); //manually passes an error to catch statement if the request code isn't in the 200-299 range, don't worry redirections are automatically followed and not passed as errors to catch statement
            }

            setGenerated(true);

            const result = await response.json();
            console.log(result);
        } 
        catch (error) {
            console.error(error.message);
        }
    }

    function select(){
        previous
    }

    return(
        <>
            <div className='buttonContainer'>
                <button onClick={getData}>get data</button>
            </div>

            {generated &&(
                <div className="container">
                    <div className="personContainer">
                        <p>name</p>
                    </div>
                </div>
            )}
        </>
    )
}

export default Game;
