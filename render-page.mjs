import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {validateData} from './core.mjs';
import {renderDestinations,serializeData} from './guest-content.mjs';

export function renderGuestPage(template,source){
 const data=validateData(source);
 if(!data.locations.length)throw Error('At least one destination is required for publication');
 const marker=/<!-- destinations:start -->[\s\S]*?<!-- destinations:end -->/;
 const dataMarker=/<!-- initial-data:start -->[\s\S]*?<!-- initial-data:end -->/;
 if(!marker.test(template)||!dataMarker.test(template))throw Error('Guest page template markers are missing');
 return template.replace(marker,()=>'<!-- destinations:start -->\n'+renderDestinations(data)+'\n<!-- destinations:end -->')
  .replace(dataMarker,()=>'<!-- initial-data:start -->\n<script type="application/json" id="initial-locations">'+serializeData(data)+'</script>\n<!-- initial-data:end -->');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const target=process.argv[2];if(!target)throw Error('Specify an output HTML path');
 const html=renderGuestPage(await readFile('index.html','utf8'),JSON.parse(await readFile('locations.json','utf8')));
 await mkdir(path.dirname(target),{recursive:true});await writeFile(target,html);
 console.log('Rendered guest page with immediate native map links: '+target);
}
