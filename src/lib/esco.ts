
export interface EscoSearchResult {
  title: string;
  uri: string;
}

export interface EscoSkill {
  title: string;
  uri: string;
  type: 'essential' | 'optional';
}

export async function searchOccupation(query: string): Promise<EscoSearchResult | null> {
  try {
    const response = await fetch(`https://ec.europa.eu/esco/api/search?text=${encodeURIComponent(query)}&language=en&type=occupation&limit=1`);
    if (!response.ok) return null;
    const data = await response.json();
    const result = data._embedded?.results?.[0];
    if (!result) return null;
    return { title: result.title, uri: result.uri };
  } catch (error) {
    console.error("ESCO Search Error:", error);
    return null;
  }
}

interface EscoApiResult {
  title: string;
  uri: string;
}

export async function suggestOccupations(query: string): Promise<EscoSearchResult[]> {
  try {
    const response = await fetch(`https://ec.europa.eu/esco/api/search?text=${encodeURIComponent(query)}&language=en&type=occupation&limit=5`);
    if (!response.ok) return [];
    const data = await response.json();
    return (data._embedded?.results || []).map((r: EscoApiResult) => ({
      title: r.title,
      uri: r.uri
    }));
  } catch (error) {
    console.error("ESCO Suggest Error:", error);
    return [];
  }
}

export async function suggestSkills(query: string): Promise<EscoSearchResult[]> {
  try {
    const response = await fetch(`https://ec.europa.eu/esco/api/search?text=${encodeURIComponent(query)}&language=en&type=skill&limit=5`);
    if (!response.ok) return [];
    const data = await response.json();
    return (data._embedded?.results || []).map((r: EscoApiResult) => ({
      title: r.title,
      uri: r.uri
    }));
  } catch (error) {
    console.error("ESCO Skill Suggest Error:", error);
    return [];
  }
}

export async function getOccupationSkills(uri: string): Promise<EscoSkill[]> {
  try {
    const response = await fetch(`https://ec.europa.eu/esco/api/resource/occupation?uri=${encodeURIComponent(uri)}&language=en`);
    if (!response.ok) return [];
    const data = await response.json();
    
    const essential = (data._links.hasEssentialSkill || []).map((s: EscoApiResult) => ({
      title: s.title,
      uri: s.uri,
      type: 'essential' as const
    }));
    
    // Optional skills can be numerous, let's limit or just take essential for now for the graph
    const optional = (data._links.hasOptionalSkill || []).slice(0, 10).map((s: EscoApiResult) => ({
      title: s.title,
      uri: s.uri,
      type: 'optional' as const
    }));

    return [...essential, ...optional];
  } catch (error) {
    console.error("ESCO Skills Error:", error);
    return [];
  }
}

export async function getSkillDetails(uri: string): Promise<{ description: string } | null> {
  try {
    const response = await fetch(`https://ec.europa.eu/esco/api/resource/skill?uri=${encodeURIComponent(uri)}&language=en`);
    if (!response.ok) return null;
    const data = await response.json();
    return {
      description: data.description?.en?.literal || "No description available."
    };
  } catch (error) {
    console.error("ESCO Skill Details Error:", error);
    return null;
  }
}
