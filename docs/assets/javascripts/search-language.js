/*
 * The search index holds every language. A page keeps the entries of its own
 * language; a page of another language adds the untranslated English ones.
 */
(() => {
  const language = document.documentElement.lang;
  const prefixes = ['es/'];
  const own = prefixes.find((prefix) => prefix === `${language}/`);
  const page = (location) => location.split('#')[0];
  const Request = window.XMLHttpRequest;

  const filter = (source) => {
    const index = JSON.parse(source);
    const translated = own
      ? new Set(index.docs.filter((doc) => doc.location.startsWith(own)).map((doc) => page(doc.location)))
      : new Set();
    index.docs = index.docs.flatMap((doc) => {
      const foreign = prefixes.some((prefix) => doc.location.startsWith(prefix));
      if (!own) return foreign ? [] : [doc];
      if (doc.location.startsWith(own)) return [doc];
      const location = `${own}${doc.location}`;
      return foreign || translated.has(page(location)) ? [] : [{ ...doc, location }];
    });
    return JSON.stringify(index);
  };

  window.XMLHttpRequest = class extends Request {
    #index = false;

    #filtered;

    open(method, url, ...rest) {
      this.#index = String(url).endsWith('/search/search_index.json');
      super.open(method, url, ...rest);
    }

    get responseType() {
      return super.responseType;
    }

    set responseType(type) {
      if (!this.#index) super.responseType = type;
    }

    get response() {
      if (!this.#index || this.readyState !== Request.DONE || this.status !== 200) return super.response;
      this.#filtered ??= new Blob([filter(this.responseText)], { type: 'application/json' });
      return this.#filtered;
    }
  };
})();
