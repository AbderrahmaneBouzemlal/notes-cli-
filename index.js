#!/usr/bin/env node
import { argv } from 'process';
import readline from 'readline';
import { create, list, update, remove, find, clean, view } from './src/notesCommands.js'
import { parseArgs } from './src/utils.js';


class CLI {
    constructor() {
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
        this.commands = {
            help: this.showHelp.bind(this),
            clear: this.clearScreen.bind(this),
            exit: this.exit.bind(this),
            create: create.bind(this),
            list: list.bind(this),
            update: update.bind(this),
            remove: remove.bind(this),
            find: find.bind(this),
            clean: clean.bind(this),
            view: view.bind(this),
        };
    }
    async start() {
        console.log("The Note taking app is strarting...\n");
        console.log("Type 'help' for available commands\n");
        while (true) {
            const input = await this.input("#: ");
            const args = parseArgs(input);
            if (args.length === 0) continue;

            const command = args.shift();

            if (this.commands[command]) {
                const shouldContinue = await this.commands[command](args);
                if (!shouldContinue) break; 
            } else {
                console.log("unknown command: ", command, "type 'help' for commands.");
            }
        }
        this.rl.close();
    }
    input(prompt) {
        return new Promise((resolve)=> {
            this.rl.question(prompt, resolve); 
        });
    }
    showHelp() {
        console.log('\n📖 Available Commands:');
        console.log('  help		- Show this help message');
        console.log('  clear		- Clear the screen');
        console.log('  exit		- Exit the CLI');
        console.log('');
        return true;
    }
    clearScreen() {
        console.clear();
        return true;
    }
    
    exit() {
        console.log('Goodbye!');
        return false;
    }
}

async function main() {
    if (argv.length == 2) {
        const cli = new CLI();
        await cli.start();
    }
    else {
        const args = argv.slice(2);
        const command = args.shift();
        const cli = new CLI();
        if (cli.commands[command]) {
            await cli.commands[command](args);
            process.exit(0);
        } else {
            console.log("unknown command: ", command, "type 'help' for commands.");
            process.exit(1);
        }
    }
}
main();

