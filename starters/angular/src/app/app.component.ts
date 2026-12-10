import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <main class="container">
      <h1>{{ title }}</h1>
      <p>Edit <code>src/app/app.component.ts</code> to update this view.</p>
    </main>
  `,
  styles: [
    `
      .container {
        min-height: 100vh;
        display: grid;
        place-content: center;
        text-align: center;
        font-family: system-ui, sans-serif;
      }
    `,
  ],
})
export class AppComponent {
  title = "Angular 19 Starter";
}
