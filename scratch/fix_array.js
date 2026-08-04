const fs = require('fs');
const path = require('path');

const targetFile = path.resolve('c:/Users/achar/OneDrive/Codes/AI-Doctor-Assistance/lib/medicine-database.ts');
let content = fs.readFileSync(targetFile, 'utf8');

const marker = "/* REMOVED BROKEN ARRAY ELEMENTS */// Automatically Added Extended Database";
const markerStart = content.indexOf(marker);
if (markerStart !== -1) {
    const nextForLoop = content.indexOf("for (const target of targets)", markerStart);
    if (nextForLoop !== -1) {
        // Find the "];" just before nextForLoop
        const arrayEnd = content.lastIndexOf("];", nextForLoop);
        if (arrayEnd !== -1 && arrayEnd > markerStart) {
            content = content.substring(0, markerStart) + content.substring(arrayEnd + 2);
            fs.writeFileSync(targetFile, content, 'utf8');
            console.log("Successfully removed the broken array elements block.");
        } else {
            console.log("Could not find array end.");
        }
    } else {
        console.log("Could not find for loop.");
    }
} else {
    console.log("Could not find marker.");
}
