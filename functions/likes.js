import {likesHandler} from './_likes.js';
export function onRequest(context){return likesHandler(context);}
