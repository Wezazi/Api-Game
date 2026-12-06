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
            //My browser kept sending a request to a seperate page every time i pressed the button because:
            //1.My getData() parameter was set to "no argument" by default and my if statement further down gets triggered if the default function parameter gets changed: parameter != "no argument". I was confused because i never sent an argument but clicking the button automatically sent the click event as an argument to the function. We can solve this by changing the onclick from onClick={getData} to onClick={() => getData()} this will prevent it from sending an argument in the function call
            //After fixing the problem describred above, i had a second problem, my requests always returned page 1, the reason is because this condition is triggered: !totalPage, it calls the preflight function but it still uses the old value and not the updated totalPages value, to solve this we can directly return the new value from the preflight function instead of trying to get it from the useState variable
            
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

        //i can call a function before creating it but im calling it afterwards incase i forget about it next month, don't want to confuse future me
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

            //i don't need to use .then because im using await so errors will be caught by catch and everything i write after the await promise applies to a resolved scenario
            setImages([fbi, civilian]);


        }
        catch (error){
            console.log(`loading images failed: ${error}`);
            setImages([null, null]);  //This will output "image not available" on both images even if only image is unavailable but not a big deal tbh, there is no reason to display only 1 image
            run(); //this will just run a new round if a image is unavailable, cons with this implementation is if images aren't available back to back, the user will think that only 1 image is taking this long to load
            return; //do i even need this?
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



    //If i have time, i should implement:
    //3.Make a blacklist for the civilians
    //4.add additional sources for civilians to make the image types different and also additional sources for most wanted people. The game is currently too easy
    //5.Figure out if i can do anything to fix the horibble fbi image loading times (maybe i can fetch like 20 images when the user first starts the game so they only have to wait 1 time)
    //7. FIGURE OUT HOW TO STOP VSCODE FROM INTERPRETING INDENTATION AS ABSOLUTELY POSITIONED WHEN COPYING CODE
    //Once i fix problem with loading times add an additional game mode where i display 10 images and the user should pick all people they think is on the fbi list


    return(
        <>

            <div className='buttonContainer flex justify-center'>
                {!gameStarted &&(
                    <button onClick={() => run()}>Start Game</button>
                )}
            </div> <br />
           

            {images ? (
                
                
                <div className="flex items-center justify-center flex-col"> {/*DO NOT USE "container" AS A CLASSNAME TO APPLY VANILLA CSS IF YOU USE TAILWIND, apparently container is also a tailwind class, i spent so much time trying to figure out why my stuff didn't take up full viewport width, it was because tailwind was applying some css to the container class*/}
                    <h1>Guess who is on the FBI most wanted list</h1>
                    <h3>Current Score: {score}</h3>
                    <form onSubmit={submitChoice}>
                        <label className="cursor-pointer"> {/*setting cursor-pointer on the labels apply it on the input element's text*/}
                            <input type="radio" name="choice" value="option 1" className="cursor-pointer"></input>  {/*https://www.material-tailwind.com/docs/html/radio-button */}
                            Person on the left
                        </label>

                        <label className="cursor-pointer">
                            <input type="radio" name="choice" value="option 2" className="cursor-pointer"></input>
                            Person on the right
                        </label><br />

                        <button type="submit" className="cursor-pointer bg-[#4CAF50] text-white hover:brightness-90 p-3 px-12 mb-4 mt-4 mx-auto flex rounded-full">Submit</button> {/*DAMN mx-auto is really nice, it centers an element but it needs to be a flex or block item that's why added flex */}
                    </form>


                    <div className="personContainer flex items-center justify-center ">

                        {civilianOnRight ? (
                            <>

                                <img src={images[0]} alt="Image not available"></img> {/*Using thumb instead of large or original size ensures that images from both sources look equally bad when enlarging, which eliminates a potential side channel*/}
                                <img src={images[1]} alt="Image not available"></img>

                                
                            </>
                        ) : (
                            <>
                                <img src={images[1]} alt="Image not available, click next images"></img>
                                <img src={images[0]} alt="Image not available, click next images"></img>

                            </>
                        )}

                    </div>
                    
                    

                </div>
            ):(gameStarted &&(
                <div className="personContainer flex items-center justify-center flex-col ">
                    <h1>Loading Images (It can take a while, i will try to implement a solution in the future)</h1>
                    <img src={loadingGif} alt="loading"></img>
                </div>
            
            ))}
        </>
    )
}

export default Game;
