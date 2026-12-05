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

    //The uids are very long so i can append pages to the uidblacklist but I'll make a seperate useState variable just to be safe
    const [pageBlacklist, setPageBlacklist] = useState([]) 

    const [person, setPerson] = useState(null);
    const [civilian, setCivilian] = useState(null);

    let url = "https://api.fbi.gov/wanted/v1/list";

    const [civilianOnRight, setcivilianOnRight] = useState(null);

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
        //2 When this condition is triggered: !totalPage, it calls the preflight function but it still uses the old value and not the updated totalPages value, to solve this we can directly return the new value from the preflight function instead of trying to get it from the useState variable
        


        function selectPage(){
            while (true){
                let randomPage = Math.floor(Math.random() * availablePages) + 1;
                if (!pageBlacklist.includes(randomPage)){
                    let currentPage = randomPage;
                    setPage(currentPage);
                    setPageBlacklist(previousPages => [...previousPages, currentPage]);
                    return currentPage;
                }
            }
            //If the user manages to go through all pages, their browser will freeze. Im too lazy to rewrite the function just to output a meessage when they have gone through all pages
        }

        
        //My browser kept using undefined url query string even though i used setPage, This happens is because it uses the previous page value, to solve this i define currentpage as page and overwrite by returning a updated value from the function if it's called
        let currentPage = page;


        if (!page || parameter != "no arguments"){
            currentPage = selectPage();
        }

        
        url = `https://api.fbi.gov/wanted/v1/list?page=${currentPage}`;

        try {
            let response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Response status: ${response.status}`);
            }

            let result = await response.json();
            console.log(result);

            select(); //yes, you can call a function before creating it

            function select(){

                const matches = result.items.filter((object) => {
                    return !uidBlacklist.includes(object.uid) && object.aliases //returns a new array with all objects that matches these two condition
                });

                if (matches.length == 0){ //An empty list is not falsey so you can't do !matches as condition
                    getData("generate a new page")
                    return; //without this return statement it will continue after calling the getData() function and therefore tries to select a person from an empty list
                }

                let randomIndex = Math.floor(Math.random() * matches.length);
                let selectedPerson = matches[randomIndex];

                setUidBlacklist(previousUids => [...previousUids, selectedPerson.uid])
                setPerson(selectedPerson);
            }


            url = "https://randomuser.me/api";
            response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Response status: ${response.status}`);
            }
            let data = await response.json();
            setCivilian(data.results[0])

            setcivilianOnRight(Math.random() < 0.5); //math.random returns a decimal between 0.0 to 0.9, the < operator checks if the number is smaller than 0.5 and returns true or false, it's the same as writing:
            /*
                let randomNumber = Math.random();
                if (randomNumber < 0.5) {
                    setFbiOnLeft(true);
                } else {
                    setFbiOnLeft(false);
                }
                so setcivilianOnRight has a ~50 percent chance of being set to true or false every button click
            */
            
        } 
        catch (error) {
            console.error(error.message);
        }

    }
    



    //If i have time, i should implement:
    //1. something to indicate that the image is loading and not frozen, the api has rate limiting, i should also prevent the civilian image from displaying while we wait for the fbi one to prevent a side channel
    

    return(
        <>
            <div className='buttonContainer flex justify-center'>
                <button onClick={() => getData()}>Next Image</button>
            </div> <br />

            {person && civilian &&(
                <div className="flex items-center justify-center flex-col"> {/*DO NOT USE "container" AS A CLASSNAME TO APPLY DEFAULT CSS IF YOU USE TAILWIND, apparently container is also a tailwind class, i spent so much time trying to figure out why my stuff didn't take up full viewport width, it was because tailwind was applying some css to the container class*/}
                    <div className="personContainer flex items-center justify-center ">

                        {civilianOnRight ? (
                            <>

                                <img src={person.images[0].thumb} alt="Image not available"></img> {/*Using thumb instead of large or original size ensures that images from both sources look equally bad when enlarging, which eliminates a potential side channel*/}
                                <img src={civilian.picture.large} alt="Image not available"></img>

                                
                            </>
                        ) : (
                            <>
                                <img src={civilian.picture.large} alt="Image not available"></img>
                                <img src={person.images[0].thumb} alt="Image not available"></img>

                            </>
                        )}


                    </div>
                    <h2>hello</h2>
                </div>
            )}
        </>
    )
}

export default Game;
