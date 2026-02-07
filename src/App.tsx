import { useState, type ChangeEvent, type FormEvent } from 'react';
import './App.css';
import { Status } from './enums/form-status';
import { isValidNumber } from './utils/utils';
import copy from './assets/images/copy.png';
import close from './assets/images/close.png';

interface ArticleData {
  title: string;
  introduction: string;
  conclusion: string;
  seo_keywords: string[];
  sections: ArticleSection[];
}

interface ArticleSection {
  heading: string;
  content: string;
}

function App() {
  const [title, setTitle] = useState('')
  const [keywords, setKeywords] = useState('')
  const [wordCount, setWordCount] = useState('')
  const [status, setStatus] = useState<Status>(Status.INITIAL)
  const [error, setError] = useState<string | null | undefined>(null)
  const [result, setResult] = useState<ArticleData | null | undefined>(null)


  function handleTitleChange(e: ChangeEvent<HTMLInputElement>) {
    setTitle(e.target.value);
  }

  function handleKeywordsChange(e: ChangeEvent<HTMLInputElement>) {
    setKeywords(e.target.value);
  }

  function handleWordCountChange(e: ChangeEvent<HTMLInputElement>) {
    setWordCount(e.target.value);
  }

  function validateInput(): string | null {
    if (title.length == 0) return 'Enter a valid title'
    if (!isValidNumber(wordCount)) return 'Word count should be a valid number'
    return null
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === Status.INPROGRESS) return;
    const err = validateInput();
    if (err !== null) return setError(err);

    setStatus(Status.INPROGRESS);

    try {
      const resp = await fetch("http://localhost:8080/generate/article", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: title,
          keywords: keywords,
          wordCount: Number(wordCount),
        })
      });
      const data = await resp.json()
      setResult(data['article'])
    } catch (error) {
      console.log(error);
      setError("Some error occured");
      setStatus(Status.ERROR);
    }
  }

  async function handleCopyArticle() {
    await navigator.clipboard.writeText('')
  }

  function handleClose() {
    setStatus(Status.INITIAL);
    setResult(null);
  }

  return (
    <div id="App">
      {result === null && (
        <div className="form_content">
          <form className='form_box' onSubmit={submit}>
            <h2>Generate Blog Posts</h2>
            {error && (<div className="form_error">{error}</div>)}
            <input placeholder='what should be the title?' type='text' onChange={handleTitleChange} />
            <input placeholder='keywords' type='text' onChange={handleKeywordsChange} />
            <input placeholder='word count?' type='text' onChange={handleWordCountChange} />
            <button type='submit'>{status === Status.INPROGRESS ? '...' : 'Generate'}</button>
          </form>
        </div>
      )}
      {result && (
        <div className="result_content">
          <div className='result_box'>
            <div className="result_options">
              <img src={copy} alt='copy' onClick={handleCopyArticle} />
              <img src={close} alt='copy' onClick={handleClose} />
            </div>
            <div className="result_article">
              <h1>{result.title}</h1>
              <p>{result.introduction}</p>
              {result.sections.map((s: ArticleSection) =>
                <div>
                  <h2>{s.heading}</h2>
                  <p>{s.content}</p>
                </div>
              )}
              <p>{result.conclusion}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
