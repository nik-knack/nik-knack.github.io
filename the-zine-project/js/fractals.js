const COPIES = 6;      // fractals shown on each image (up to 9)
const SIZE = 0.65;     // size of each one, as a fraction of the image

function createSVG(tag, attributes) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attributes)) {
        element.setAttribute(name, value);
    }
    return element;
}

function addShape(id, polygons) {
    const xs = polygons.flat().map(([x]) => x);
    const ys = polygons.flat().map(([, y]) => y);
    const minX = Math.min(...xs), width = Math.max(...xs) - minX;
    const minY = Math.min(...ys), height = Math.max(...ys) - minY;
    const size = Math.max(width, height);

    const outline = polygons.map(points => 'M' + points
        .map(([x, y]) => `${(x - minX) / size},${(y - minY) / size}`)
        .join('L') + 'Z').join('');

    document.getElementById('shapes').append(createSVG('path', { id, d: outline }));
    return id;
}

function kochSnowflake(depth) {
    const h = Math.sqrt(3) / 2;
    let points = [[0.5, 0], [1, h], [0, h]];

    for (let i = 0; i < depth; i++) {
        points = points.flatMap(([ax, ay], index) => {
            const [bx, by] = points[(index + 1) % points.length];
            const dx = (bx - ax) / 3;
            const dy = (by - ay) / 3;
            const peak = [ax + 1.5 * dx + dy * h, ay + 1.5 * dy - dx * h];
            return [[ax, ay], [ax + dx, ay + dy], peak, [ax + 2 * dx, ay + 2 * dy]];
        });
    }
    return [points];
}

function minkowskiIsland(depth) {
    // [steps along the side, steps out from the side]
    const zigzag = [[0, 0], [1, 0], [1, 1], [2, 1], [2, 0], [2, -1], [3, -1], [3, 0]];
    let points = [[0, 0], [1, 0], [1, 1], [0, 1]];

    for (let i = 0; i < depth; i++) {
        points = points.flatMap(([ax, ay], index) => {
            const [bx, by] = points[(index + 1) % points.length];
            const dx = (bx - ax) / 4;
            const dy = (by - ay) / 4;
            return zigzag.map(([along, out]) =>
                [ax + dx * along + dy * out, ay + dy * along - dx * out]);
        });
    }
    return [points];
}

function pythagorasTree(depth) {
    const squares = [];

    // a and b are the bottom corners; negative y points up the screen
    function grow([ax, ay], [bx, by], level) {
        const dx = bx - ax;
        const dy = by - ay;
        const d = [ax + dy, ay - dx]; // top-left
        const c = [bx + dy, by - dx]; // top-right
        squares.push([[ax, ay], [bx, by], c, d]);

        if (level < depth) {
            const apex = [d[0] + (dx + dy) / 2, d[1] + (dy - dx) / 2];
            grow(d, apex, level + 1);
            grow(apex, c, level + 1);
        }
    }

    grow([0, 0], [1, 0], 0);
    return squares;
}

export const SHAPES = [
    addShape('snowflake', kochSnowflake(3)),
    addShape('island', minkowskiIsland(2)),
    addShape('tree', pythagorasTree(6))
];

let clipCount = 0;

export function makeClip(shape) {
    const id = `clip${clipCount++}`;
    const clip = createSVG('clipPath', { id, clipPathUnits: 'objectBoundingBox' });

    // Split the image into 9 cells and fill some, so copies don't pile up
    const cells = [0, 1, 2, 3, 4, 5, 6, 7, 8]
        .sort(() => Math.random() - 0.5)
        .slice(0, COPIES);
    const room = 1 / 3 - SIZE;

    for (const cell of cells) {
        const x = (cell % 3) / 3 + Math.random() * room;
        const y = Math.floor(cell / 3) / 3 + Math.random() * room;
        clip.append(createSVG('use', {
            href: `#${shape}`,
            transform: `translate(${x} ${y}) scale(${SIZE})`
        }));
    }

    document.getElementById('clips').append(clip);
    return `url(#${id})`;
}