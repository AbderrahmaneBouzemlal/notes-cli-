import {saveDB, getDB, insert} from "./db.js";
import { processOptions } from "./utils.js";

export const create = async(args) => {
  if (args.length < 2) {
    console.log("Insufficient args");
    return true;
  }
  const allowedTags = ['--tags', '-t'];
  const tags = processOptions(args, allowedTags);
  const note = {
    id: crypto.randomUUID(),
    title: args[0],
    content: args[1],
    tags,
    createdAt: Date.now(),
  }
  await insert(note);
  console.log(`${note.title} - ${note.id}`);
  return true;
}

export const find = async(args) => {
  if (args.length < 1) {
    console.log("Insufficient args");
    return true;
  }
  
  const db = await getDB();
  const tags = processOptions(args, ['--tags', '-t']);
  const keyword = args[0] ? args[0].toLowerCase() : null;

  const note = db.notes.find(note => {
    const matchesKeyword = keyword ?
      note.title.toLowerCase().includes(keyword) ||
      note.content.toLowerCase().includes(keyword) : true;
    const matchesTags = tags.length > 0 ?
      tags.every(tag => note.tags.includes(tag)) : true;
    return matchesKeyword && matchesTags;
  });
  
  if (!note) {
    console.log("Note not found");
    return true;
  }
  
  console.log(`${note.title} - ${note.id}`);
  console.log(note.content);
  return true;
}

export const view = async(id) => {
  const db = await getDB();

  if (id.length < 1) {
    console.log("Insufficient args");
    return true;
  }

  id = id[0];

  const note = db.notes.find(note => note.id === id);
  
  if (!note) {
    console.log("Note not found");
    return true;
  }
  
  console.log(`${note.title} - ${note.id}`);
  console.log(note.content);
  console.log(`Tags: ${note.tags.join(', ')}`);
  console.log(`Created At: ${new Date(note.createdAt).toLocaleString()}`);
  return true;
}

export const remove = async (id) => {
  const db = await getDB();

    if (id.length < 1) {
    console.log("Insufficient args");
    return true;
  }

  id = id[0];
  const noteIndex = db.notes.findIndex(note => note.id === id);
  
  if (noteIndex === -1) {
    console.log("Note not found");
    return true;
  }
  
  const note = db.notes[noteIndex];
  db.notes.splice(noteIndex, 1);
  await saveDB(db);
  console.log(`Note ${note.title} - ${note.id} removed`);
  return true;
}

export const list = async () => {
  const db = await getDB();
  
  if (db.notes.length === 0) {
    console.log("No notes found");
    return true;
  }
  
  db.notes.forEach(note => {
    console.log(`${note.title} - ${note.id}`);
  });
  return true;
}

export const update = async (args) => {
  if (args.length < 2) {
    console.log("Insufficient args");
    return true;
  }
  
  const db = await getDB();
  const id = args[0];
  const allowedTags = ['--tags', '-t'];
  const tags = processOptions(args, allowedTags);
  const noteIndex = db.notes.findIndex(note => note.id === id);

  if (noteIndex === -1) {
    console.log("Note not found");
    return true;
  }
  
  const note = db.notes[noteIndex];
  db.notes[noteIndex] = {
    ...note,
    title: args[1] || note.title,
    content: args[2] || note.content,
    tags: tags.length > 0 ? tags : note.tags,
  };
  
  await saveDB(db);
  console.log(`Note ${db.notes[noteIndex].title} - ${db.notes[noteIndex].id} updated`);
  return true;
}

export const clean = async () => { 
  await saveDB({notes: []});
  console.log("All notes removed");
  return true;
}