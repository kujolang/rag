# Kujo RAG · Check the source

[Watch and replay the queries](https://kujo-rag-a6d7540.devio-digital.workers.dev/) · [Evidence](proof.json) · [Transcript](transcript.txt) · [Captions](captions.srt)

Two deadlines appear in a fictional conference handbook. An agent uses the RAG Starter Kit to retrieve the speaker instructions and check the exact sentence before replying. The returned range is 1–5. The agent cites the deadline on line 3. A separate query retrieves the poster deadline. Limiting results to one demonstrates the workflow and does not guarantee a correct answer for every question.

## Replay

From this directory with Kujo 1.11.0 and Node on PATH, run `node measure.mjs | diff - proof.json`. This film harness copies the Kujo entrypoint, source, config and ten sample files into a temporary directory, runs the real commands below, checks both citations against the files and deletes the index. The share page switches between these recorded results.

```sh
kujo run main.kujo -- ingest --path handbook
export KUJO_RAG_TOP_K=1
kujo run main.kujo -- query --question "When are speaker slides due?"
kujo run main.kujo -- query --question "What is the poster deadline?"
```

The film animates CLI excerpts, a calendar comparison and a sample agent reply. The dial uses the [Scout Bloodshot sequence](https://github.com/kujolang/scout/tree/main/docs/media/scout) with the ten handbook files. Its sweep is illustrative. The closing frame uses the Kujo mark, Departure Mono and the [RAG website artwork](https://kujolang.ai/images/rag-knowledge-retrieval-1a78f38afccc.webp).

## Production

Install Node dependencies with npm ci. Run `bash render.sh preview` with FFmpeg for keyframes. The soundtrack includes original Sound music and Siren V4 narration. Restore the private takes folder for `bash render.sh`. For paid regeneration copy script.json to voice.json and run `node narrate.mjs --plan` before `node narrate.mjs --allow-tts`. Run `node check.mjs` to check the CLI replay, MP4 streams and embedded captions. Authenticated publication uses `bash share/deploy.sh`.
