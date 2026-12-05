import {useEffect, useState, useRef} from "react";
import "./Game.css"

function Game(){
    const storedUsername = localStorage.getItem("username");
    const storedPassword = localStorage.getItem("password");

    if (!storedUsername || !storedPassword){ //Delete the entries from devtools to test this
        window.location.href="/registration";
    }


    const [person, setPerson] = useState(null);
    

    // I noticed that the blacklist didn't work, react rerenders a component everytime a state is change. setPerson(object); updates the state so react runs the game function again which redefines blacklist as a empty list
    // There are two solutions to make blacklist keep its values during component rerenders, either i make the blacklist a useState component or i can use import useRef and type const blacklist = useRef([]); and console.log(blacklist.current); instead of console.log(blacklist); 
    // useState is more intuative to me & we just learned how to update a html list while keeping previous values, i can apply that to updating a usestate list

    const [blacklist, setBlacklist] = useState([]); 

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

                    let uid = result.items[randomIndex].uid //just realized that block scope just means that the variable can't be reached outside of the closest pair of surrounding curly braces {}, you can't reach this variable from the select function
                    

                    //i noticed that i kept getting the same 20 people, that's because i didn't specify page in the api request, it would be boring if the user always got the same page when they start a new session so i need to make the pages random, we know that each page contains 20 people so shouldn't be hard to implement something
                    //I also need to handle cases where none of the people in the page match the condition to get displayed
                    
                    //to prevent user to get the same results in the same session
                    if (!blacklist.includes(uid)){

                        //Noticed that missing posters didn't contain aliases so i will use that to exclude them from the game out of respect
                        if(result.items[randomIndex].aliases){
                            number = randomIndex;

                            setBlacklist(previousUids => [...previousUids, uid]) //Sets a list with all previous list values + the new list value
                            break
                        }

                    }

                }

                let object = result.items[number]
                setPerson(object);
            }

            
            //console.log(blacklist) //This will log the values from the previous blacklist, move it outside the getData() function to log the current blacklist

        } 
        catch (error) {
            console.error(error.message);
        }

    }
    console.log(blacklist) //remember that the double console.log is because of strict mode, during release we would remove strict mode and it would stop running everything twice



    return(
        <>
            <div className='buttonContainer'>
                <button onClick={getData}>get data</button>
            </div>

            {person &&(
                <div className="container">
                    <div className="personContainer">
                        <p>Name: {person.aliases[0]}</p>


                    </div>
                </div>
            )}
        </>
    )
}

export default Game;
