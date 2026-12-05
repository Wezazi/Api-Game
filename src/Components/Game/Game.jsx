import {useEffect, useState, useRef} from "react";
import "./Game.css"

function Game(){
    const storedUsername = localStorage.getItem("username");
    const storedPassword = localStorage.getItem("password");

    if (!storedUsername || !storedPassword){ //Delete the entries from devtools to test this
        window.location.href="/registration";
    }

    const [totalPages, setTotalPages] = useState(null);

    // I noticed that the blacklist didn't work, react rerenders a component everytime a state is change. setPerson(object); updates the state so react runs the game function again which redefines blacklist as a empty list
    // There are two solutions to make blacklist keep its values during component rerenders, either i make the blacklist a useState component or i can use import useRef and type const blacklist = useRef([]); and console.log(blacklist.current); instead of console.log(blacklist); 
    // useState is more intuative to me & we just learned how to update a html list while keeping previous values, i can apply that to updating a usestate list
    const [uidBlacklist, setUidBlacklist] = useState([]); 

    //I will create a useState variable for the page to make it unaffected by rerenders
    const [page, setPage] = useState(null); 

    //The uids are very long so i can append pages to the same blacklist but I'll make a seperate useState variable just to be safe
    const [pageBlacklist, setPageBlacklist] = useState([]) 

    const [person, setPerson] = useState(null);

    let url = "https://api.fbi.gov/wanted/v1/list";

    async function preflight(){
        try{
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Response status: ${response.status}`);
            }
            const result = await response.json();

            let entriesPerPage = result.items.length //amount of objects returned per page
            let entries = result.total; //total amount of wanted objects
            setTotalPages(Math.ceil(entries / entriesPerPage)); //Math.ceil() rounds up to the next whole number, so that the last page will count as a page even if it has less than 20 entries
        }
        catch (error){
            console.error(error.message);
        }
    }

    async function getData(parameter = "no arguments") {

        if (!totalPages){
            await preflight();
        }


        function selectPage(){
            while (true){
                let randomPage = Math.floor(Math.random() * totalPages) + 1;
                if (!pageBlacklist.includes(randomPage)){
                    let currentPage = randomPage
                    setPage(currentPage)
                    setPageBlacklist(previousPages => [...previousPages, currentPage])
                    break
                }
            }
        }


        

        if (!page || parameter != "no arguments"){
            selectPage();
        }

        
        url = `https://api.fbi.gov/wanted/v1/list?page=${page}`;

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Response status: ${response.status}`);
            }

            const result = await response.json();
            console.log(result);

            select(); //yes, you can call a function before creating it

            function select(){

                let number;
                
                while (true){

                    let entriesInCurrentPage = result.items.length;
                    let randomIndex = Math.floor(Math.random() * entriesInCurrentPage);

                    let uid = result.items[randomIndex].uid //just realized that block scope just means that the variable can't be reached outside of the closest pair of surrounding curly braces {}, you can't reach this variable from the select function
                    

                    //i noticed that i kept getting the same 20 people, that's because i didn't specify page in the api request, it would be boring if the user always got the same page when they start a new session so i need to make the pages random, we know that each page contains 20 people so shouldn't be hard to implement something
                    //I also need to handle cases where none of the people in the page match the condition to get displayed
                    
                    //to prevent user to get the same results in the same session
                    if (!uidBlacklist.includes(uid)){


                        //Noticed that missing posters didn't contain aliases so i will use that to exclude them from the game out of respect
                        if(result.items[randomIndex].aliases){
                            number = randomIndex;
                            setUidBlacklist(previousUids => [...previousUids, uid]) //Sets a list with all previous list values + the new list value
                            break
                        }

                    }

                }

                let object = result.items[number]
                setPerson(object);
            }

            
            //console.log(uidBlacklist) //This will log the values from the previous blacklist, move it outside the getData() function to log the current blacklist

        } 
        catch (error) {
            console.error(error.message);
        }

    }
    console.log(uidBlacklist) //remember that the double console.log is because of strict mode, during release we would remove strict mode and it would stop running everything twice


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
