# TF Book Studio

Offline Android app for writing a Pashto book and exporting it as a print-ready PDF.

## Features

- Book sections: title page, book information, dedication, preface, chapters and poems.
- Poetry layout with correct right-to-left typesetting.
- Cover designer and page templates, with a choice of Pashto and Latin fonts.
- Page sizes such as A5, with page numbers and automatic pagination.
- Exports the finished book as a PDF.

## Tech

Java shell + WebView (HTML, CSS, JavaScript), Android SDK 34, min SDK 21. Headless browser tests for layout and pagination.

Package `com.tariqfaizi.bookstudio` · version 1.4

## Layout

```
app/src/                 Java shell (storage, PDF export)
app/assets/              the app: index.html, js/, css/
test/                    headless tests and fixtures
licenses/                font licences
build.sh                 manual build pipeline
```

## Note on this repository

This repository holds the source code. Binary assets (fonts, launcher icons, bundled native libraries) and the signing key are not included, so the project will not build as-is. The build script shows the full pipeline: `aapt2` → `javac` → `d8` → `zipalign` → `apksigner`, without Gradle.

The app is not on Google Play. An APK is available on request.

## Author

**Tariq Faizi** — BSc Computer Science, Paktia University. Android apps, web, and database development.

- GitHub: [tariq-faizi](https://github.com/tariq-faizi)
- LinkedIn: [tariq-faizi-af](https://www.linkedin.com/in/tariq-faizi-af/)
- Email: tariqfaizizazai@gmail.com
