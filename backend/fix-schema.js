const fs = require('fs');
const original = fs.readFileSync('C:/Users/USER/Desktop/learn online/prisma/schema.prisma', 'utf8');
let current = fs.readFileSync('C:/Users/USER/Desktop/learn online/backend/prisma/schema.prisma', 'utf8');

const mappings = {};
const lines = original.split('\n');
for (const line of lines) {
  const mapMatch = line.match(/@map\("([^"]+)"\)/);
  if (mapMatch) {
    const fieldMatch = line.match(/^(\s+)(\w+)/);
    if (fieldMatch) {
      const oldName = fieldMatch[2];
      const newName = mapMatch[1];
      mappings[oldName] = newName;
    }
  }
}

console.log('Found', Object.keys(mappings).length, 'mappings');

for (const [oldName, newName] of Object.entries(mappings)) {
  const regex = new RegExp('\\b' + oldName + '\\b', 'g');
  current = current.replace(regex, newName);
}

fs.writeFileSync('C:/Users/USER/Desktop/learn online/backend/prisma/schema.prisma', current);
console.log('Schema updated');
