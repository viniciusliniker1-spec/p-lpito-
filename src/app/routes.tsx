import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Home from "../features/home/Home";
import BiblePage from "../features/bible/BiblePage";
import LibraryPage from "../features/library/LibraryPage";
import SettingsPage from "../features/settings/SettingsPage";
import { Layout } from "./Layout";
import { NotFound } from "./NotFound";

const ThemesPage = lazy(() => import("../features/themes/ThemesPage"));
const SermonWizard = lazy(() => import("../features/sermon/SermonWizard"));
const SermonPage = lazy(() => import("../features/sermon/SermonPage"));
const PulpitMode = lazy(() => import("../features/sermon/PulpitMode"));
const StudyNew = lazy(() => import("../features/study/StudyNew"));
const StudyPage = lazy(() => import("../features/study/StudyPage"));

function Loading() {
  return (
    <div className="page" role="status" aria-live="polite">
      <div className="skeleton" style={{ height: 28, width: "60%" }} />
      <div className="skeleton mt-4" style={{ height: 120 }} />
      <span className="sr-only">Carregando…</span>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        {/* Modo Púlpito: tela cheia, sem navegação */}
        <Route path="/pregacao/:id/pulpito" element={<PulpitMode />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/temas" element={<ThemesPage />} />
          <Route path="/pregacao/nova" element={<SermonWizard />} />
          <Route path="/pregacao/:id" element={<SermonPage />} />
          <Route path="/estudo/novo" element={<StudyNew />} />
          <Route path="/estudo/:id" element={<StudyPage />} />
          <Route path="/biblia/:livro?/:capitulo?" element={<BiblePage />} />
          <Route path="/biblioteca" element={<LibraryPage />} />
          <Route path="/ajustes" element={<SettingsPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
