/** Public plugin record as stored in src/data/plugins.json (only the fields the app uses). */
export interface Plugin {
  mctools_pluginid: string;
  mctools_name: string;
  mctools_version: string;
  mctools_description: string;
  mctools_authors: string;
  mctools_categorieslist?: string | null;
  mctools_averagedownloadcount: number;
  mctools_totaldownloadcount: number;
  mctools_averagefeedbackratingallversions: number;
  mctools_totalfeedbackallversion?: number;
  mctools_downloadurl: string;
  mctools_firstreleasedate: string;
  mctools_isopensource: boolean;
  mctools_latestreleasedate: string;
  mctools_logourl?: string | null;
  mctools_projecturl: string | null;
  mctools_latestreleasenote: string | null;
  mctools_nugetid?: string;
  mctools_xrmtoolboxversiondependency?: string | null;
}
