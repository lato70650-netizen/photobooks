const books = {
  timosha: {
    title: "Тимоша и папа в Стране Больших Колёс",
    pageCount: 22,
    blankPages: [20, 21, 22],
    samples: [
      { files: ["timosha-cover"], caption: "Обложка", descriptions: ["Тимоша, папа и трактор Гуся на обложке"] },
      { files: ["timosha-4", "timosha-5"], photo: "timosha-catalog-1", caption: "Знакомство с трактором Гусей", descriptions: ["Тимоша на плечах у папы. Перед ними трактор Гуся.", "Тимоша и папа рядом с огромной тыквой."] },
      { files: ["timosha-12", "timosha-13"], photo: "timosha-catalog-2", caption: "Тимоша придумывает, как остановить тыкву", descriptions: ["Тыква катится с холма. Машины буксуют в грязи.", "Тимоша предлагает надеть на трактор гусеницы."] },
    ],
  },
  anfisa: {
    title: "Анфиса и штурман полуночного ветра",
    pageCount: 62,
    blankPages: [],
    samples: [
      { files: ["anfisa-cover"], caption: "Обложка", descriptions: ["Анфиса в корзине аэростата с подзорной трубой на обложке"] },
      { files: ["anfisa-4", "anfisa-5"], photo: "anfisa-catalog-1", caption: "Оглавление и начало первой главы", descriptions: ["Оглавление книги из семи глав.", "Первая глава «Беглец в шафрановых полосках». Анфиса в корзине аэростата."] },
      { files: ["anfisa-56", "anfisa-57"], photo: "anfisa-catalog-2", caption: "Места из путешествия Анфисы", descriptions: ["Страница о ярмарочной площади Солнцеграда.", "Страница о поющих песках и лазурной сельве."] },
    ],
  },
  alice: {
    title: "Алиса, мама и колыбельная для упавшей звёздочки",
    pageCount: 22,
    blankPages: [21, 22],
    samples: [
      { files: ["alice-cover"], caption: "Обложка", descriptions: ["Алиса и мама с маленькой звёздочкой на обложке"] },
      { files: ["alice-4", "alice-5"], photo: "alice-catalog-1", caption: "Алиса и мама находят звёздочку", descriptions: ["Алиса с мамой смотрят из окна в ночное небо.", "Алиса и мама замечают звёздочку в кусте крыжовника."] },
      { files: ["alice-12", "alice-13"], photo: "alice-catalog-2", caption: "Колыбельная для звёздочки", descriptions: ["Алиса согревает звёздочку и поёт ей.", "Звёздочка снова сияет, а над травой летят одуванчики."] },
    ],
  },
  anyutka: {
    title: "Анютка и песенка тёплого моря",
    pageCount: 22,
    blankPages: [20, 21, 22],
    samples: [
      { files: ["anyutka-cover"], caption: "Обложка", descriptions: ["Анютка с мамой и папой на берегу тёплого моря."] },
      { files: ["anyutka-4", "anyutka-5"], caption: "Анютка находит звенящую ракушку", descriptions: ["Анютка с родителями подбегает к морю.", "Анютка и папа рассматривают ракушку у воды."] },
      { files: ["anyutka-12", "anyutka-13"], caption: "Анютка и папа помогают крабу", descriptions: ["Анютка замечает краба Архипа под камушком.", "Папа убирает камушек, а Анютка протягивает крабу ладонь."] },
    ],
  },
};

const pathFor = (file) => `assets/${file}.webp`;
const loop = (index, total) => (index + total) % total;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const narrowReader = window.matchMedia("(max-width: 700px)");
const warmedImages = new Set();

for (const [key, book] of Object.entries(books)) {
  function slide(numbers, label, singleSide) {
    const files = numbers.map((number) => number === 1 ? `${key}-cover` : `${key}-${number}`);
    const sample = book.samples.find((item) => item.files[0] === files[0]);
    const descriptions = sample?.descriptions ?? numbers.map((number) => {
      if (number === 2) return "Задняя обложка книги";
      const page = `Страница ${number - 2}`;
      return book.blankPages.includes(number) ? `${page} (пустая)` : page;
    });
    const allBlank = numbers.every((number) => book.blankPages.includes(number));
    const pageLabel = allBlank ? `${label} (${numbers.length === 1 ? "пустая" : "пустые"})` : label;
    const closed = numbers[0] <= 2;
    return { files, label: pageLabel, caption: sample?.caption ?? pageLabel, descriptions, singleSide, closed };
  }

  // The print files place the back cover second, ahead of the story.
  book.slides = [slide([1], "Обложка", "right"), slide([3], "Страница 1", "right")];
  for (let number = 4; number <= book.pageCount; number += 2) {
    if (number === book.pageCount) {
      book.slides.push(slide([number], `Страница ${number - 2}`, "left"));
    } else {
      book.slides.push(slide([number, number + 1], `Страницы ${number - 2}–${number - 1}`));
    }
  }
  book.slides.push(slide([2], "Задняя обложка", "left"));
  book.mobileSlides = book.slides.flatMap((spread) => spread.files.map((file, page) => {
    const number = Number(file.slice(file.lastIndexOf("-") + 1));
    const label = spread.files.length === 1 ? spread.label
      : `Страница ${number - 2}${book.blankPages.includes(number) ? " (пустая)" : ""}`;
    return {
      ...spread,
      files: [file],
      descriptions: [spread.descriptions[page]],
      label,
      singleSide: "right",
    };
  }));
  book.previews = book.samples.filter((sample) => sample.photo);
}

function getViewerSlides(book) {
  return narrowReader.matches ? book.mobileSlides : book.slides;
}

async function prepareImage(file, width, height, description = "") {
  const image = new Image(width, height);
  image.alt = description;
  image.src = pathFor(file);
  await image.decode();
  return image;
}

function warmImages(files, width, height) {
  for (const file of files) {
    if (warmedImages.has(file)) continue;
    warmedImages.add(file);
    prepareImage(file, width, height).catch(() => warmedImages.delete(file));
  }
}

function showFrame(container, frame, direction, animate = true, duration = 270) {
  const previous = container.querySelector(".current-book-frame");
  frame.classList.add("current-book-frame");

  if (!previous || !animate || reducedMotion.matches) {
    container.replaceChildren(frame);
    return;
  }

  previous.getAnimations().forEach((animation) => animation.cancel());
  previous.classList.replace("current-book-frame", "previous-book-frame");
  previous.setAttribute("aria-hidden", "true");
  container.replaceChildren(previous, frame);

  const transition = frame.animate(
    [{ opacity: 0, transform: `translateX(${direction * 12}px)` }, { opacity: 1, transform: "translateX(0)" }],
    { duration, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
  );
  transition.finished.then(() => previous.remove(), () => previous.remove());
}

function setupFeatured(featuredOpen) {
  const featuredTitle = document.querySelector("#featured-title");
  const featuredIndex = document.querySelector("#featured-index");
  const bookStage = featuredOpen.parentElement;
  const featuredChoices = document.querySelectorAll("[data-featured-book]");

  bookStage.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || reducedMotion.matches) return;
    const bounds = bookStage.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    bookStage.style.setProperty("--light-x", `${(event.clientX - bounds.left) / bounds.width * 100}%`);
    bookStage.style.setProperty("--light-y", `${(event.clientY - bounds.top) / bounds.height * 100}%`);
    bookStage.classList.add("is-lit");
  });
  bookStage.addEventListener("pointerleave", () => bookStage.classList.remove("is-lit"));
  let featuredShown = { key: "timosha", index: 0 };
  let featuredTarget = featuredShown;

  async function selectFeatured(key, index, direction) {
    const target = { key, index };
    featuredTarget = target;
    const book = books[key];

    if (featuredShown.key === key && featuredShown.index === index) {
      featuredIndex.textContent = `Пример ${index + 1} из ${book.previews.length}`;
      return;
    }

    try {
      const frame = await prepareImage(book.previews[index].photo, 1440, 900);
      if (featuredTarget !== target) return;
      frame.classList.add("hero-book-photo");
      showFrame(featuredOpen, frame, direction);

      featuredShown = target;
      const sourceTitle = document.querySelector(`.tone-${key} .showcase-copy h3`);
      featuredTitle.className = `tone-${key}`;
      if (sourceTitle) {
        featuredTitle.replaceChildren(...Array.from(sourceTitle.childNodes, (node) => node.cloneNode(true)));
      } else {
        featuredTitle.textContent = book.title;
      }
      featuredIndex.textContent = `Пример ${index + 1} из ${book.previews.length}`;
      featuredOpen.setAttribute("aria-label", `Открыть книгу «${book.title}» крупнее`);
      featuredChoices.forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.featuredBook === key));
      });
      warmImages(book.previews.map((slide) => slide.photo), 1440, 900);
    } catch {
      if (featuredTarget !== target) return;
      featuredTarget = featuredShown;
      featuredIndex.textContent = "Разворот не открылся. Попробуйте ещё раз.";
    }
  }

  document.querySelectorAll("[data-featured-step]").forEach((button) => {
    button.addEventListener("click", () => {
      const { key, index } = featuredTarget;
      const step = Number(button.dataset.featuredStep);
      selectFeatured(key, loop(index + step, books[key].previews.length), step);
    });
  });

  featuredChoices.forEach((button) => {
    const key = button.dataset.featuredBook;
    const warm = () => warmImages([books[key].previews[0].photo], 1440, 900);
    button.addEventListener("pointerenter", warm);
    button.addEventListener("focus", warm);
    button.addEventListener("click", () => {
      if (featuredTarget.key !== key) selectFeatured(key, 0, 1);
    });
  });
  window.addEventListener("load", () => warmImages([books.timosha.previews[1].photo], 1440, 900), { once: true });

  featuredOpen.addEventListener("click", () => {
    const { key, index } = featuredShown;
    const book = books[key];
    const firstFile = book.previews[index].files[0];
    const slide = getViewerSlides(book).findIndex((item) => item.files.includes(firstFile));
    selectViewer(book, slide, 1, true);
  });
  document.querySelector("#read-featured").addEventListener("click", () => {
    selectViewer(books[featuredShown.key], 0, 1, true);
  });
}

const viewer = document.querySelector("#book-viewer");
const viewerTitle = document.querySelector("#viewer-title");
const viewerMedia = document.querySelector("#viewer-media");
const viewerCaption = document.querySelector("#viewer-caption");
const viewerSelect = document.querySelector("#viewer-select");
const viewerSteps = document.querySelectorAll("[data-viewer-step]");
let viewerShown;
let viewerTarget;
let endPageTurn;

function makeViewerFrame(slide, images) {
  const frame = document.createElement("div");
  frame.className = "viewer-spread";
  if (narrowReader.matches) {
    frame.classList.add("is-mobile-page", "is-single");
    frame.append(...images);
    return frame;
  }
  if (slide.singleSide) {
    const empty = document.createElement("span");
    empty.className = "viewer-empty-page";
    empty.classList.toggle("viewer-paper", !slide.closed);
    empty.setAttribute("aria-hidden", "true");
    frame.classList.add("is-single");
    frame.append(...(slide.singleSide === "left" ? [...images, empty] : [empty, ...images]));
  } else {
    frame.append(...images);
  }
  return frame;
}

function turnPage(frame, direction) {
  const previous = viewerMedia.querySelector(".current-book-frame");
  const PageFlip = window.St?.PageFlip;
  if (!previous || !PageFlip || reducedMotion.matches) {
    showFrame(viewerMedia, frame, direction, true, 400);
    return;
  }

  const mediaBounds = viewerMedia.getBoundingClientRect();
  const portrait = narrowReader.matches;
  const leftPage = previous.children[0].getBoundingClientRect();
  const rightPage = portrait ? leftPage : previous.children[1].getBoundingClientRect();
  const width = Math.floor(rightPage.width);
  const height = Math.floor(rightPage.height);
  if (!width || !height) {
    showFrame(viewerMedia, frame, direction, true, 400);
    return;
  }

  const overlay = document.createElement("div");
  overlay.className = "page-turn";
  overlay.setAttribute("aria-hidden", "true");
  Object.assign(overlay.style, {
    left: `${(portrait ? rightPage.left : leftPage.right - width) - mediaBounds.left}px`,
    top: `${rightPage.top - mediaBounds.top}px`,
    width: `${width * (portrait ? 1 : 2)}px`,
    height: `${height}px`,
  });

  // Use the same soft-page animation, with one full-size page on phones.
  const turnsForward = direction > 0;
  const spreads = turnsForward ? [previous, frame] : [frame, previous];
  const sheets = spreads.flatMap((spread) => Array.from(spread.children, (page) => {
    const sheet = document.createElement("div");
    sheet.dataset.density = "soft";
    if (page.src) {
      const image = page.cloneNode();
      image.alt = "";
      sheet.append(image);
    } else if (page.classList.contains("viewer-paper")) {
      sheet.classList.add("viewer-paper");
    }
    return sheet;
  }));

  const duration = 1150;
  const step = portrait ? 1 : 2;
  const startPage = turnsForward ? 0 : step;
  const destPage = turnsForward ? step : 0;
  let player;
  let timeout;
  function dispose() {
    if (endPageTurn !== dispose) return;
    endPageTurn = undefined;
    clearTimeout(timeout);
    if (player?.getUI()) player.destroy();
    overlay.remove();
    if (previous.parentElement === viewerMedia) viewerMedia.replaceChildren(frame);
  }

  frame.classList.add("current-book-frame");
  viewerMedia.replaceChildren(previous, overlay);
  endPageTurn = dispose;
  timeout = setTimeout(dispose, duration + 200);
  try {
    player = new PageFlip(overlay, {
      width,
      height,
      startPage,
      flippingTime: duration,
      flipEasing: (progress) => progress * progress * (3 - 2 * progress),
      maxShadowOpacity: 0.42,
      autoSize: false,
      usePortrait: portrait,
      useMouseEvents: false,
    });
    player.on("init", () => requestAnimationFrame(() => {
      if (endPageTurn !== dispose) return;
      player.on("flip", ({ data }) => {
        if (data === destPage) queueMicrotask(dispose);
      });
      if (turnsForward) player.flipNext("bottom");
      else player.flipPrev("bottom");
    }));
    player.loadFromHTML(sheets);
  } catch {
    dispose();
  }
}

function buildViewerControls(book) {
  viewerTitle.textContent = book.title;
  viewerSelect.replaceChildren(...getViewerSlides(book).map((slide, index) => new Option(slide.label, index)));
}

function setViewerPosition(book, index) {
  viewerSelect.selectedIndex = index;
  viewerSteps.forEach((button) => {
    const next = index + Number(button.dataset.viewerStep);
    button.disabled = next < 0 || next >= getViewerSlides(book).length;
  });
}

async function selectViewer(book, index, direction, opening = false, preferredFile) {
  const slides = getViewerSlides(book);
  const slide = slides[index];
  if (!slide) return;
  const file = slide.files.includes(preferredFile) ? preferredFile : slide.files[0];
  const target = { book, index, file };
  viewerTarget = target;

  if (!opening && viewerShown?.book === book && viewerShown.index === index) {
    viewerCaption.textContent = slide.caption;
    setViewerPosition(book, index);
    return;
  }

  try {
    const pages = await Promise.all(slide.files.map((file, page) => (
      prepareImage(file, 900, 1200, slide.descriptions[page])
    )));
    if (viewerTarget !== target) return;

    endPageTurn?.();
    const frame = makeViewerFrame(slide, pages);
    if (opening) buildViewerControls(book);
    viewerCaption.textContent = slide.caption;
    setViewerPosition(book, index);
    viewerMedia.classList.toggle("is-single", Boolean(slide.singleSide));
    viewerMedia.scrollTop = 0;
    if (!opening && viewerShown?.book === book && Math.abs(index - viewerShown.index) === 1) {
      turnPage(frame, Math.sign(index - viewerShown.index));
    } else {
      showFrame(viewerMedia, frame, direction, !opening, 400);
    }
    viewerShown = target;

    if (opening && !viewer.open) viewer.showModal();
    const nearbyFiles = [slides[index - 1], slides[index + 1]].flatMap((item) => item?.files ?? []);
    warmImages(nearbyFiles, 900, 1200);
  } catch {
    if (viewerTarget !== target) return;
    if (opening) {
      buildViewerControls(book);
      viewerMedia.classList.add("is-single");
      const message = document.createElement("p");
      message.classList.add("viewer-error");
      message.textContent = "Страница не открылась. Выберите обложку или разворот ещё раз.";
      viewerMedia.replaceChildren(message);
      viewerShown = undefined;
      viewerTarget = { book, index: -1 };
      viewerCaption.textContent = "";
      setViewerPosition(book, -1);
      if (!viewer.open) viewer.showModal();
    } else {
      viewerCaption.textContent = "Разворот не открылся. Попробуйте ещё раз.";
      viewerTarget = viewerShown ?? { book, index: -1 };
      setViewerPosition(book, viewerTarget.index);
    }
  }
}

function moveViewer(step) {
  if (!viewerTarget) return;
  const { book, index } = viewerTarget;
  const next = index + step;
  if (next < 0 || next >= getViewerSlides(book).length) return;
  selectViewer(book, next, step);
}

function closeViewer() {
  viewerTarget = undefined;
  swipeStart = undefined;
  endPageTurn?.();
  viewer.close();
}

let swipeStart;
viewerMedia.addEventListener("pointerdown", (event) => {
  swipeStart = undefined;
  if (!narrowReader.matches || !event.isPrimary || event.button !== 0) return;
  swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  viewerMedia.setPointerCapture(event.pointerId);
});
viewerMedia.addEventListener("pointerup", (event) => {
  const start = swipeStart;
  swipeStart = undefined;
  if (!start || start.id !== event.pointerId) return;
  if (viewerMedia.hasPointerCapture(event.pointerId)) viewerMedia.releasePointerCapture(event.pointerId);
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  if (Math.abs(dx) >= 35 && Math.abs(dx) > Math.abs(dy) * 1.25) moveViewer(dx < 0 ? 1 : -1);
});
viewerMedia.addEventListener("pointercancel", () => { swipeStart = undefined; });
viewerMedia.addEventListener("lostpointercapture", () => { swipeStart = undefined; });
viewerMedia.addEventListener("dragstart", (event) => {
  if (narrowReader.matches) event.preventDefault();
});

narrowReader.addEventListener("change", () => {
  if (!viewer.open && !viewerTarget) return;
  const current = viewerTarget ?? viewerShown;
  if (!current) return;
  swipeStart = undefined;
  endPageTurn?.();
  const index = getViewerSlides(current.book).findIndex((slide) => slide.files.includes(current.file));
  selectViewer(current.book, Math.max(0, index), 0, true, current.file);
});
window.addEventListener("resize", () => endPageTurn?.());
reducedMotion.addEventListener("change", () => endPageTurn?.());

document.querySelectorAll("[data-book]").forEach((button) => {
  const book = books[button.dataset.book];
  const warm = () => warmImages(book.slides[0].files, 900, 1200);
  button.addEventListener("pointerenter", warm);
  button.addEventListener("focus", warm);
  button.addEventListener("click", () => selectViewer(book, 0, 1, true));
});
const featuredOpen = document.querySelector("#open-featured");
if (featuredOpen) setupFeatured(featuredOpen);
viewerSelect.addEventListener("change", () => {
  if (!viewerTarget) return;
  const { book, index } = viewerTarget;
  const next = viewerSelect.selectedIndex;
  if (next >= 0 && next !== index) selectViewer(book, next, Math.sign(next - index));
});
viewerSteps.forEach((button) => {
  button.addEventListener("click", () => moveViewer(Number(button.dataset.viewerStep)));
});
document.querySelector("#close-viewer").addEventListener("click", closeViewer);
document.querySelector("#viewer-contact").addEventListener("click", closeViewer);
viewer.addEventListener("cancel", () => {
  viewerTarget = undefined;
  swipeStart = undefined;
  endPageTurn?.();
});
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) closeViewer();
});
viewer.addEventListener("keydown", (event) => {
  if (event.target === viewerSelect) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    moveViewer(event.key === "ArrowLeft" ? -1 : 1);
  }
});
