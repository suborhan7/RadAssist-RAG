# RadAssist-RAG

RadAssist-RAG drafts a chest X-ray report by finding similar past cases and
giving their reports to a language model as evidence. The doctor sees the draft
next to the cases it came from, then edits and finalises it. Reports can be
written in English or Bangla, and everything runs on one local machine.

It is an undergraduate thesis project from the Department of Computer Science
and Engineering, BRAC University.

> **Research prototype. Not clinically validated.** No radiologist or other
> clinician has evaluated its output. Do not use it for patient care.

![Report page: the masked X-ray beside the drafted impression, validation warnings and consistency check](thesis%20final%20report/05_screenshots/31-result-partial-light.png)

## Status

| Part | State |
|---|---|
| Retrieval pipeline (data cleaning, splits, embeddings, ChromaDB index) | Complete |
| Backend (FastAPI, 26 API operations) | Working |
| Web app (Next.js) | Working, from sign-in to a finalised report |
| Evaluation | Automated evaluation done; no blinded manual review or clinician review is recorded |
| Deployment | Runs locally only; there is no hosted demo |

## What the web app does

- **Accounts and patients:** register and sign in, add and search patients, and
  see a patient's earlier reports.
- **New examination:** upload a frontal chest X-ray. The app checks the file,
  covers burned-in text with black boxes, and rejects images that do not look
  like a frontal chest X-ray.
- **Report drafting:** retrieve the five most similar cases, answer an optional
  clinical questionnaire, and get a seven-section draft.
- **Evidence:** read the retrieved cases, their similarity scores and how far
  they agree with each other.
- **Review:** edit or regenerate a section, compare the text with the AI draft
  word by word, then finalise. Only the doctor who created a report can change it.
- **Follow-up:** ask questions about a report, or compare it with an earlier one
  for the same patient.
- **Output and display:** print or save as PDF through the browser, switch
  between English and Bangla, and use a light or dark theme.

| New examination | Retrieved evidence |
|---|---|
| ![New examination page after a report has been generated](thesis%20final%20report/05_screenshots/13-generate-complete-dark.png) | ![Evidence page showing five retrieved cases](thesis%20final%20report/05_screenshots/32-evidence-light.png) |

All 33 screens are in the [screenshot folder](thesis%20final%20report/05_screenshots/manifest.md).

## How it works

```mermaid
flowchart TD
    A[Upload X-ray] --> B[Check the file and declared view]
    B --> C[Cover burned-in text]
    C --> D[Create image embedding with BiomedCLIP]
    D --> E{Looks like a frontal chest X-ray?}
    E -- No --> R[Reject with a reason]
    E -- Yes --> F[Find 5 similar cases in ChromaDB]
    F --> G[Combine their reports and labels as evidence]
    G --> H[Llama 3 8B writes the draft]
    H --> I[Check structure, evidence support and consistency]
    I --> J[Doctor reviews, edits and finalises]
```

The language model receives the **text** of the similar cases, not the X-ray
itself. The draft can therefore only be as good as the cases retrieved.

All models are used as released; none was trained or fine-tuned for this project.

| Layer | Technology |
|---|---|
| Image embeddings | BiomedCLIP (512 dimensions) |
| Vector database | ChromaDB, 2,462 training cases |
| Language model | Llama 3 8B through Ollama |
| Text masking | EasyOCR |
| Backend | FastAPI, SQLAlchemy, Alembic, SQLite |
| Sign-in | JWT in an httpOnly cookie, Argon2 password hashing |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |

## Results

The data is the public IU/Indiana chest X-ray dataset (3,851 studies).
Near-duplicate reports were grouped before splitting, so that copies of one
report could not fall in both the training and test sets.

**Which image model finds the most similar cases?** Macro-averaged scores on the
validation split:

| Model | nDCG@10 | Recall@5 |
|---|---|---|
| **BiomedCLIP** | **0.1745** | **0.5875** |
| DenseNet121 | 0.1324 | 0.5127 |
| Generic CLIP | 0.1140 | 0.5227 |
| Random | 0.1021 | 0.5155 |

BiomedCLIP was chosen. Its lead over generic CLIP was statistically clear on
nDCG@10 but not on Recall@5.

**Did the grounding fixes help?** The same 477 test cases before and after the
prompt changes (v1.1 and v1.2):

| Measure | Before | After |
|---|---|---|
| Mentions change over time with no earlier study (lower is better) | 35.0% | 2.7% |
| Findings and impression contradict each other (lower is better) | 4.6% | 0.8% |
| CheXbert micro-F1 for the impression (higher is better) | 0.525 | 0.589 |

Report generation took 4.5 seconds on average on an RTX 4070 Ti SUPER.

**What did not work**

- Giving the model full case reports instead of only their labels did not
  clearly improve the main accuracy measure (macro-F1 difference +0.026, 95% CI
  −0.020 to +0.071).
- Rare findings remain weak. Pneumonia recall fell from 0.150 to 0.050 after the
  fixes, on only 20 cases.
- A larger model, Qwen 2.5 14B, scored lower and was slower, so Llama 3 8B was kept.

Full tables and methods: [evaluation results](thesis%20final%20report/06_results/README.md)
and [fact sheet](docs/thesis/thesis_facts.md).

## Known limitations

- The planned blinded manual review of the v1.2 changes has no recorded result.
- Bangla reports work, but their quality has never been measured, and the
  consistency checks run on English only.
- Consistency problems are shown to the doctor but not corrected. The check for
  text copied from a retrieved case has no threshold set, so it never raises a warning.
- Text masking has not been tested against real patient identifiers, because the
  dataset was already de-identified.
- Only frontal X-rays are accepted.
- There are no admin roles, and doctors' registration (BMDC) numbers are not verified.

More detail: [known defects](thesis%20final%20report/08_admin/known_defects.md)
and [open items](thesis%20final%20report/08_admin/open_items.md).

## Run it locally

You need Python 3.12, Node.js, [Ollama](https://ollama.com) and the IU/Indiana
dataset. An NVIDIA GPU is strongly recommended; the project was developed with
16 GB of video memory, of which the models used about 7 GB.

The dataset, embeddings and search index are not in this repository, so step 2
is required before the app can retrieve cases. Run every command from the
repository root unless it starts with `cd`.

**1. Install**

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
pip install easyocr transformers # needed, but not yet in requirements.txt
ollama pull llama3:8b
```

**2. Build the search index**

Put `indiana_reports.csv` and `indiana_projections.csv` in `ml/datasets/raw/`,
and the images in `ml/datasets/raw/images/images_normalized/`. Then run these in order:

```bash
python ml/preprocessing/build_study_index.py --config ml/config/phase0_config.yaml --data-root .
python ml/preprocessing/clean_reports.py --config ml/config/phase0_config.yaml --data-root .
python ml/preprocessing/make_splits.py --config ml/config/phase0_config.yaml --data-root .
python ml/preprocessing/phi_masking.py --config ml/config/phase0_config.yaml --data-root .
python ml/preprocessing/build_master_metadata.py --config ml/config/phase0_config.yaml --data-root .
python ml/embeddings/generate_embeddings.py --config ml/config/phase0_config.yaml --data-root .
python ml/retrieval/prepare_train_metadata.py --config ml/config/phase0_config.yaml --data-root .
python ml/retrieval/build_chroma_index.py --config ml/config/phase0_config.yaml --data-root .
```

**3. Start the backend**

```bash
cd backend
alembic upgrade head
python -m uvicorn app.main:app --port 8000
```

Set the `JWT_SECRET_KEY` environment variable to your own secret before using
the app anywhere other than your own machine. The CheXbert checkpoint is
optional: set `CHEXBERT_CHECKPOINT_PATH` to its location if you have it. Without
it, only the contradiction check is skipped.

**4. Start the web app** in a second terminal, while the backend is running:

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run generate-types
npm run dev
```

Open <http://localhost:3000>. Use `localhost` rather than `127.0.0.1`, or sign-in
will not work.

## Tests

```bash
cd backend && python -m pytest tests -q
cd frontend && npm test
```

The last full run recorded in the repository (23 September 2026) passed all 534
backend and 138 frontend tests. The `ml/` scripts have no automated tests.

## Repository structure

```
backend/                FastAPI app, database migrations and tests
frontend/               Next.js web app
ml/                     Data preparation, embeddings, indexing and evaluation
shared/                 Embedding and text-masking code used by ml/ and backend/
e2e/                    Browser tests of the full doctor workflow
docs/                   Development log, decisions and evaluation reports
design/                 Interface mockups
thesis final report/    Report, diagrams, screenshots and result tables
```

Good places to start: [feature list](thesis%20final%20report/01_facts/feature_catalogue.md),
[backend architecture](thesis%20final%20report/02_backend/backend_architecture.md) and
[development log](docs/methodology/development_log.md).

## Team

Built by a three-student thesis team in the Department of Computer Science and
Engineering, BRAC University.
