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
    console.log("The Note taking app is starting...\n");
    console.log("Type 'help' for available commands\n");
    
    while (true) {
      try {
        const input = await this.input("#: ");
        const args = parseArgs(input);
        
        if (args.length === 0) continue;
        
        const command = args.shift();
        
        if (this.commands[command]) {
          const shouldContinue = await this.commands[command](args);
          if (!shouldContinue) break;
        } else {
          console.log(`Unknown command: '${command}'. Type 'help' for available commands.`);
        }
      } catch (error) {
        console.error('Error executing command:', error.message);
      }
    }
    
    this.rl.close();
  }

  input(prompt) {
    return new Promise((resolve) => {
      this.rl.question(prompt, resolve);
    });
  }

  showHelp() {
    console.log('\n📖 Available Commands:');
    console.log('\n🔧 System Commands:');
    console.log('  help              - Show this help message');
    console.log('  clear             - Clear the screen');
    console.log('  exit              - Exit the CLI');
    console.log('\n📝 Note Commands:');
    console.log('  create <title> <content> [--tags tag1 tag2]  - Create a new note');
    console.log('  list                                          - List all notes');
    console.log('  find <keyword> [--tags tag1 tag2]             - Find notes by keyword or tags');
    console.log('  view <id>                                     - View a specific note');
    console.log('  update <id> <title> <content> [--tags]        - Update a note');
    console.log('  remove <id>                                   - Remove a note');
    console.log('  clean                                         - Remove all notes');
    console.log('\n💡 Examples:');
    console.log('  create "My Note" "Note content" --tags work urgent');
    console.log('  find "meeting" -t work');
    console.log('  update abc-123 "Updated Title" "New content"');
    console.log('');
    return true;
  }

  clearScreen() {
    console.clear();
    return true;
  }

  exit() {
    console.log('Goodbye! 👋');
    return false;
  }
}

async function main() {
  if (argv.length === 2) {
    // Interactive mode
    const cli = new CLI();
    await cli.start();
  } else {
    // Command-line mode
    const args = argv.slice(2);
    const command = args.shift();
    const cli = new CLI();
    
    if (cli.commands[command]) {
      try {
        await cli.commands[command](args);
        process.exit(0);
      } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
      }
    } else {
      console.log(`Unknown command: '${command}'. Type 'help' for available commands.`);
      process.exit(1);
    }
  }
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});