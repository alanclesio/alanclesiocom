(function () {
  const screen = document.getElementById("screen");

  const PROMPT =
    '<span class="prompt">alanclesio@portfolio</span> ' +
    '<span class="path">~</span> ' +
    '<span class="git">(main)</span> <span class="arrow">❯</span> ';

  const skills = [
    ["JavaScript / TS", 92],
    ["Python", 90],
    [".NET Core", 88],
    ["React / Next.js", 88],
    ["Angular", 84],
    ["Node.js", 86],
    ["Azure", 86],
    ["AWS", 82],
    ["Databricks", 80],
    ["Snowflake", 80],
    ["SQL / NoSQL", 83],
  ];

  // Build the scripted output as an array of node-producing steps.
  const steps = [];

  function cmd(text) {
    const el = document.createElement("div");
    el.className = "line reveal";
    el.innerHTML = PROMPT;
    const command = document.createElement("span");
    command.className = "cmd";
    command.textContent = text;
    el.appendChild(command);
    return el;
  }
  function out(html, cls) {
    const el = document.createElement("div");
    el.className = "line reveal" + (cls ? " " + cls : "");
    el.innerHTML = html;
    return el;
  }
  function spacer() {
    const el = document.createElement("div");
    el.className = "block reveal";
    el.style.height = "2px";
    return el;
  }

  const about = `I design and build software that teams can run and maintain.
My work spans APIs, data pipelines, and cloud platforms.
I've also led engineering teams through complex migrations.`;

  steps.push(() => cmd("whoami"));
  steps.push(() => {
    const wrap = document.createElement("div");
    wrap.className = "reveal";
    wrap.innerHTML =
      '<h1 class="banner">Alan Clésio</h1>' +
      '<div class="role">// Solution Designer · Software Engineering &amp; Cloud Architecture</div>';
    return wrap;
  });
  steps.push(() => spacer());

  steps.push(() => cmd("cat about.txt"));
  steps.push(() => out('<span class="muted">' + about + '</span>'));
  steps.push(() => spacer());

  steps.push(() => cmd("./skills.sh --list"));
  steps.push(() => {
    const grid = document.createElement("div");
    grid.className = "skill-grid reveal";
    skills.forEach(([name, pct]) => {
      const row = document.createElement("div");
      row.className = "skill-row";
      row.innerHTML =
        '<span class="skill-name">' + name + "</span>" +
        '<span class="bar"><span style="--w:' + pct + '%"></span></span>';
      grid.appendChild(row);
    });
    return grid;
  });
  steps.push(() => spacer());

  steps.push(() => cmd("ls ./contact"));
  steps.push(() =>
    out(
        '<span class="key">email</span>    <span class="val">contact@alanclesio.com</span>\n' +
      '<span class="key">site</span>     <a href="https://alanclesio.com">alanclesio.com</a>\n' +
      '<span class="key">status</span>   <span class="ok">● open to connecting</span>'
    )
  );
  steps.push(() => spacer());

  // interactive prompt
  steps.push(() => {
    const wrap = document.createElement("div");
    wrap.className = "input-line reveal";
    wrap.innerHTML =
      PROMPT +
      '<input id="userInput" autocomplete="off" spellcheck="false" aria-label="terminal input" />';
    return wrap;
  });
  steps.push(() => out('<span class="hint">Type <b>help</b> and press <b>Enter</b> ↵</span>'));

  // Render steps with a staggered delay for a "loading" feel.
  let i = 0;
  function next() {
    if (i >= steps.length) {
      initInteractive();
      return;
    }
    const node = steps[i]();
    node.style.animationDelay = "0s";
    screen.appendChild(node);
    const isCmd = node.classList.contains("line") &&
      node.innerHTML.includes('class="cmd"');
    i++;
    setTimeout(next, isCmd ? 260 : 150);
  }

  // ---- Interactive shell ----
  function println(html, cls) {
    insertLine(out(html, cls));
  }

  function insertLine(el) {
    el.style.animationDelay = "0s";
    // insert before the input line group
    const inputLine = document.querySelector(".input-line");
    screen.insertBefore(el, inputLine);
  }

  const COMMANDS = {
    help() {
      println(
        '<span class="muted">available commands:</span>\n' +
        '  <span class="key">whoami</span>     who is this\n' +
        '  <span class="key">skills</span>     list technical skills\n' +
        '  <span class="key">about</span>      short bio\n' +
        '  <span class="key">contact</span>    how to reach me\n' +
        '  <span class="key">social</span>     find me online\n' +
        '  <span class="key">clear</span>      clear the screen\n' +
        '  <span class="key">help</span>       show this message'
      );
    },
    whoami() { println('<span class="banner" style="font-size:18px">Alan Clésio</span> <span class="muted">— Solution Designer</span>'); },
    about() {
      println('<span class="muted">' + about + '</span>');
    },
    skills() {
      println('<span class="muted">' + skills.map(s => "• " + s[0] + " (" + s[1] + "%)").join("\n") + "</span>");
    },
    contact() {
      println(
        '<span class="key">email</span>  <span class="val">contact@alanclesio.com</span>\n' +
        '<span class="key">site</span>   <a href="https://alanclesio.com">alanclesio.com</a>'
      );
    },
    social() {
      println(
        '<span class="key">github</span>   <a href="https://github.com/alanclesio" target="_blank" rel="noopener noreferrer">github.com/alanclesio</a>\n' +
        '<span class="key">linkedin</span> <a href="https://www.linkedin.com/in/alanclesio" target="_blank" rel="noopener noreferrer">linkedin.com/in/alanclesio</a>'
      );
    },
    clear() {
      // remove everything except input group
      const nodes = [...screen.children];
      const inputLine = document.querySelector(".input-line");
      const hint = inputLine && inputLine.nextElementSibling;
      nodes.forEach(n => {
        if (n !== inputLine && n !== hint) screen.removeChild(n);
      });
    },
  };

  function initInteractive() {
    const input = document.getElementById("userInput");
    if (!input) return;
    input.focus();
    document.addEventListener("click", () => input.focus());

    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const raw = input.value.trim();
      const value = raw.toLowerCase();
      insertLine(cmd(raw));
      input.value = "";
      if (!value) return;
      if (Object.prototype.hasOwnProperty.call(COMMANDS, value)) {
        COMMANDS[value]();
      } else {
        const error = out("", "muted");
        const hint = document.createElement("span");
        hint.className = "key";
        hint.textContent = "help";
        error.append("zsh: command not found: " + raw + " — try ", hint);
        insertLine(error);
      }
      input.scrollIntoView({ block: "nearest" });
    });
  }

  next();

  // ---- Interactive backdrop effects (mouse + scroll) ----
  (function backdropFX() {
    const root = document.documentElement;
    let tx = 50, ty = 40, cx = 50, cy = 40, raf = null;

    function render() {
      // ease the glow toward the pointer for a smooth trail
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      root.style.setProperty("--mx", cx.toFixed(2) + "%");
      root.style.setProperty("--my", cy.toFixed(2) + "%");
      if (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) {
        raf = requestAnimationFrame(render);
      } else {
        raf = null;
      }
    }
    function kick() { if (raf === null) raf = requestAnimationFrame(render); }

    window.addEventListener("pointermove", (e) => {
      tx = (e.clientX / window.innerWidth) * 100;
      ty = (e.clientY / window.innerHeight) * 100;
      kick();
    }, { passive: true });

    function onScroll() {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      root.style.setProperty("--shift", p.toFixed(3));
      root.style.setProperty("--scrollGlow", p.toFixed(3));
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  })();
})();
