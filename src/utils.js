export const parseArgs = (args) => {
    const finalArg = [];
    let currentArg = '';
    let insideQuotes = false;
    let quoteChar = null;
    
    for (let i = 0; i < args.length; i++) {
        const char = args[i];
        
        if ((char === '"' || char === "'") && !insideQuotes) {
            insideQuotes = true;
            quoteChar = char;
            continue;
        } 
        else if (char === quoteChar && insideQuotes) {
            insideQuotes = false;
            quoteChar = null;
            continue;
        }
        
        if (char === ' ' && !insideQuotes) {
            if (currentArg !== '') {
                finalArg.push(currentArg.trim());
                currentArg = '';
            }
        } 
        currentArg += char;
    }
    
    if (currentArg !== '') {
        finalArg.push(currentArg.trim());
    }
    
    return finalArg;
}

export const processOptions = (args, allowedOptions) => {
    let tags = [];

    for (let i = 0; i < args.length; i++) {
        if (allowedOptions.includes(args[i]) && i + 1 < args.length) {
            if ( args[i + 1].startsWith('--') || args[i + 1].startsWith('-')) {
                console.log("Tags value is missing");
                return true;
            }
            if (args[i + 1].trim() === '') {
                console.log("Tags value is missing");
                return true;
            }
            tags = args[i + 1].split(',').map(tag => tag.trim());
            args.splice(i, 2);
            break;
        }
    }
    return tags;
}
