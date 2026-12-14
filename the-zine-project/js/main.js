import { SHAPES, makeClip } from './fractals.js';

const API = 'https://collectionapi.metmuseum.org/public/collection';
const POOL_SIZE = getRandom(345);
const DELAY_MS = 5000;

let gallery = document.getElementById('gallery');
let template = document.getElementById('artworkTemplate');
let usedOffsets = new Set(); 
  
function getRandom(max) {
    return Math.floor(Math.random() * max);
}

async function getJSON(url) {
    const response = await fetch(url);
    return response.json();
}

function getUnunsedOffset() {
    let offset;
    do {
        offset = getRandom(POOL_SIZE);
    } while (usedOffsets.has(offset)) {
        usedOffsets.add(offset);
        return offset;
    }
}

async function showRandomArtwork() {
    try {
        const { objectIDs } = await getJSON(
            `${API}/v1.1/search?hasImages=true&isOnView=true&isPublicDomain=true&offset=${getUnunsedOffset()}`);
        
        if(!objectIDs?.length) throw new Error('No Results');

        let art = await getJSON(`${API}/v1/objects/${objectIDs[0]}`);
        if(!art.primaryImageSmall) throw new Error('No image available');

        let card = template.content.cloneNode(true);
        card.querySelector('.titleElement').textContent = art.title;
        card.querySelector('.imageElement').src = art.primaryImageSmall;
        card.querySelector('.imageElement').alt = art.title;

        let shape = SHAPES[getRandom(SHAPES.length)];
        card.querySelector('.imageElement').style.clipPath = makeClip(shape);
        card.querySelector('.linkElement').href = art.objectURL;
        
        gallery.append(card);
    } catch (error) {
        console.log(error);
    }

    if (usedOffsets.size < POOL_SIZE) {
        setTimeout(showRandomArtwork, DELAY_MS);
    }
}

showRandomArtwork();