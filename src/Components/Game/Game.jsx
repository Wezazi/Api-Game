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
            let availablePages = Math.ceil(entries / entriesPerPage)
            setTotalPages(availablePages); //Math.ceil() rounds up to the next whole number, so that the last page will count as a page even if it has less than 20 entries
       
            return availablePages 
        }
        catch (error){
            console.error(error.message);
        }
    }

    async function getData(parameter = "no arguments") {
        
        let availablePages = totalPages;

        if (!totalPages){
            availablePages = await preflight();
        }
        //My browser kept sending a request to a seperate page every time i pressed the button, there were 2 reasons for this:
        //1.My getData() parameter was set to "no argument" by default and my if statement further down gets triggered if the default function parameter gets changed: parameter != "no argument". I was confused because i never sent an argument but clicking the button automatically sent the click event as an argument to the function. We can solve this by changing the onclick from onClick={getData} to onClick={() => getData()} this will prevent it from sending an argument in the function call
        //2 When !otalPage it calls the preflight function but it still uses the old value and not the updated totalPages value, to solve this we can directly return the new value from the preflight function 
        


        function selectPage(){
            while (true){
                let randomPage = Math.floor(Math.random() * totalPages) + 1;
                if (!pageBlacklist.includes(randomPage)){
                    let currentPage = randomPage;
                    setPage(currentPage);
                    setPageBlacklist(previousPages => [...previousPages, currentPage]);
                    return currentPage;
                }
            }
        }

        
        //My browser kept using undefined url query string even though i used setPage, This happens is because it uses the previous page value, to solve this i define currentpage as page and overwrite by returning a updated value from the function if it's called
        let currentPage = page;


        if (!page || parameter != "no arguments"){
            currentPage = selectPage();
        }

        
        url = `https://api.fbi.gov/wanted/v1/list?page=${currentPage}`;

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Response status: ${response.status}`);
            }

            const result = await response.json();
            console.log(result);

            select(); //yes, you can call a function before creating it

            function select(){

                const matches = result.items.filter((object) => {
                    return !uidBlacklist.includes(object.uid) && object.aliases //returns a new array with all objects that matches these two condition
                });

                if (matches.length == 0){ //An empty list is not falsey so you can't do !matches as condition
                    getData("generate a new page")
                    return; //otherwise it will continue after calling the getData() functin and therefore tries to select a person from an empty list
                }

                let randomIndex = Math.floor(Math.random() * matches.length);
                let selectedPerson = matches[randomIndex];

                setUidBlacklist(previousUids => [...previousUids, selectedPerson.uid])
                setPerson(selectedPerson);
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
                <button onClick={() => getData()}>get data</button>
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
