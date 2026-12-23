import {useEffect, useState, useRef} from "react";
import "./Game.css";
import loadingGif from "../../assets/loading.gif";

function Game(){
    const storedUsername = localStorage.getItem("username");
    const storedPassword = localStorage.getItem("password");

    if (!storedUsername || !storedPassword){ 
        window.location.href="/registration";
    }

    const [totalPages, setTotalPages] = useState(null);

    // I noticed that the blacklist didn't work, react rerenders a component everytime a state is change. setPerson(object); updates the state so react runs the game function again which redefines blacklist as a empty list
    // There are two solutions to make blacklist keep its values during component rerenders, either i make the blacklist a useState component or i can use import useRef and type const blacklist = useRef([]); and console.log(blacklist.current); instead of console.log(blacklist); 
    // useState is more intuative to me & we just learned how to update a html list while keeping previous values, i can apply that to updating a usestate list
    const [uidBlacklist, setUidBlacklist] = useState([]); 

    const [page, setPage] = useState(null); 

    const [pageBlacklist, setPageBlacklist] = useState([]) 
    const [civilianOnRight, setcivilianOnRight] = useState(null);
    const [images, setImages] = useState(null);
    const [gameStarted, setGameStarted] = useState(false);
    const [score, setScore] = useState(0);


    async function fbi(){

        async function preflight(){
            try{
                const url = "https://api.fbi.gov/wanted/v1/list";
                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error(`Response status: ${response.status}`);
                }
                const result = await response.json();

                let entriesPerPage = result.items.length
                let entries = result.total; 
                let availablePages = Math.ceil(entries / entriesPerPage)
                setTotalPages(availablePages); 
        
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
            }

            let currentPage = page;
            if (!page || parameter != "no arguments"){
                currentPage = selectPage();
            }

            const url = `https://api.fbi.gov/wanted/v1/list?page=${currentPage}`;

            try{
                let response = await fetch(url);
                if (!response.ok) {
                    throw new Error(`Response status: ${response.status}`);
                }

                let result = await response.json();

                function selectFbi(){

                    const matches = result.items.filter((object) => {
                        return !uidBlacklist.includes(object.uid) && object.aliases //returns a new array with all objects that matches these two condition
                    });

                    if (matches.length == 0){
                        let selectedFbi = getData("generate a new page")
                        return selectedFbi;
                    }

                    let randomIndex = Math.floor(Math.random() * matches.length);
                    let selectedFbi = matches[randomIndex];

                    setUidBlacklist(previousUids => [...previousUids, selectedFbi.uid])
                    return selectedFbi;
                }

                let selectedFbi = selectFbi();
                return selectedFbi;
            }
            catch (error) {
                console.error(error.message);
            }
        }

        let selectedFbi = getData();
        return selectedFbi;
    }


    async function civilian() {

        async function getData(){
            try{
                const url = "https://randomuser.me/api";
                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error(`Response status: ${response.status}`);
                }
                let data = await response.json();
                let selectedCivilian = data.results[0];
                return selectedCivilian;
            
            }
            catch (error){
                console.log(`Civilian fetch failed: ${error}`);
            }
        } 
        let selectedCivilian = await getData()
        return selectedCivilian;

    }

    
    function preloadImage(src){

        const img = new Image() //creates a new image element

        return new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;

            img.src = src; //putting this inside the promise instead of after const img to prevent the promise from missing the onload event because the source might load before the promise is created
            //I was worried that the image might be resolved as loaded before i add the image source but i verified that an image doesn't count as loaded without a src value //https://www.w3schools.com/jsref/tryit.asp?filename=tryjsref_img_onload
        });

    }

    async function loadImages(fbi, civilian){

        try{
            await Promise.all(
                [preloadImage(fbi), preloadImage(civilian)]
            )

            //i don't need to use .then because im using await so errors will be caught by catch statement and everything i write after the await promise applies to a resolved scenario
            setImages([fbi, civilian]);


        }
        catch (error){
            console.log(`loading images failed: ${error}`);
            setImages([null, null]);  
            run();
        }

    }
    
    

    async function run(){

        setGameStarted(true);
        setImages(null);

        let selectedFbi = await fbi();
        let selectedCivilian = await civilian();
        setcivilianOnRight(Math.random() < 0.5);

        let fbiImage = selectedFbi.images[0].thumb
        let civilianImage = selectedCivilian.picture.large
        loadImages(fbiImage, civilianImage)
    }



    function submitChoice(event){
        event.preventDefault();

        const choice = event.target.choice.value;

        if (choice == "option 1" && civilianOnRight == true){
            console.log("correct");
            setScore(prevScore => prevScore + 1);
        }
        else if (choice == "option 2" && civilianOnRight == false){
            console.log("correct");
            setScore(prevScore => prevScore + 1);
        }
        else{
            console.log("incorrect");
            setScore(prevScore => prevScore - 1);
        }
        run()

    }

    return(
        <>

            <div className='buttonContainer flex justify-center'>
                {!gameStarted &&(
                    <div> 
                        <h2>Guess which one of the two people are in the FBI most wanted list</h2>
                        <button className="startButton mx-auto block" onClick={() => run()}>Start Game</button>
                    </div>
                )}
            </div> <br />
           

            {images ? (
                
                
                <div className="flex items-center justify-center flex-col">
                    <h1>Guess who is on the FBI most wanted list</h1>
                    <h3>Current Score: {score}</h3>
                    <form onSubmit={submitChoice}>
                        <label className="cursor-pointer">
                            <input type="radio" name="choice" value="option 1" className="cursor-pointer"></input>
                            Person on the left
                        </label>

                        <label className="cursor-pointer">
                            <input type="radio" name="choice" value="option 2" className="cursor-pointer"></input>
                            Person on the right
                        </label><br />

                        <button type="submit" className="cursor-pointer bg-[#4CAF50] text-white hover:brightness-90 p-3 px-12 mb-4 mt-4 mx-auto flex rounded-full">Submit</button> {/* mx-auto centers an element but it needs to be applied on a flex or block element*/}
                    </form>


                    <div className="personContainer flex items-center justify-center ">

                        {civilianOnRight ? (
                            <>

                                
                                <img className="person" src={images[0]} alt="Image not available"></img> {/*Using thumb instead of large or original size ensures that images from both sources look equally bad when enlarging, which eliminates a potential side channel*/}
                                <img className="person" src={images[1]} alt="Image not available"></img>
                                
                                


                            </>
                        ) : (
                            <>

                               
                                <img className="person" src={images[1]} alt="Image not available, click next images"></img>
                                <img className="person" src={images[0]} alt="Image not available, click next images"></img>
                                

                            </>
                        )}

                    </div>
                    
                    

                </div>
            ):(gameStarted &&(
                <div className="personContainer flex items-center justify-center flex-col ">
                    <h1>Loading Images (It can take a while)</h1>
                    <img src={loadingGif} alt="loading"></img>
                </div>
            
            ))}
        </>
    )
}

export default Game;
