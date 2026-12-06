import { PKB } from './pkb.js';
export default function handler(req, res) {
  res.status(200).json({ pkb: PKB });
}
