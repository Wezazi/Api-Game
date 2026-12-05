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

    let blacklist = [];

    async function getData() {
        const url = "https://api.fbi.gov/wanted/v1/list";

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Response status: ${response.status}`); //manually passes an error to catch statement if the request code isn't in the 200-299 range, don't worry redirections are automatically followed and not passed as errors to catch statement
            }

            const result = await response.json();
            console.log(result);

            select(); //yes, you can call a function before creating it

            function select(){

                let number;
                
                while (true){
                    //the amount of results will probably change in the future so best to not hardcode the amount
                    //let amount = result.total //total is total amount of records in the fbi database, not total objects returned by my request, make sure to remove + 1 from randomIndex
                    
                    let amount = result.items.length
                    let randomIndex = Math.floor(Math.random() * amount);

                    let uid = result.items[randomIndex].uid 
                    
                    
                    //just realized that block scope just means that the variable can't be reached outside of the closest pair of surrounding curly braces {}, you can't reach this variable from the select function
                    
                    //to prevent user to get the same results in the same session
                    if (!blacklist.includes(uid)){
                        number = randomIndex;
                        blacklist.push(uid)
                        break
                    }

                }

                let object = result.items[number]
                setPerson(object);
            }

            
        } 

        catch (error) {
            console.error(error.message);
        }
    }


    return(
        <>
            <div className='buttonContainer'>
                <button onClick={getData}>get data</button>
            </div>

            {person &&(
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
