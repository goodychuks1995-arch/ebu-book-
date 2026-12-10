const express = require("express");
const router = express.Router();
const { supabase } = require('../config/supabase'); // your existing service-role client

const BUCKET = "Scheme of work"; // exact bucket id

// list (free, so no login required)
router.get("/", async (req, res) => {
  const { data, error } = await supabase
    .from("scheme_of_work")
    .select("id, title, level, category, price_kobo, is_premium")
    .order("level")
    .order("title");
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

async function signed(req, res, download) {
  const { data: row, error } = await supabase
    .from("scheme_of_work")
    .select("file_path, title")
    .eq("id", req.params.id)
    .single();
  if (error || !row) return res.status(404).json({ error: "File not found" });

  const options = download ? { download: true } : undefined;
  const { data, error: signError } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(row.file_path, 120, options);
  if (signError) return res.status(500).json({ error: signError.message });
  res.json({ url: data.signedUrl });
}

router.get("/:id/download", (req, res) => signed(req, res, true));
router.get("/:id/view", (req, res) => signed(req, res, false));

module.exports = router;
