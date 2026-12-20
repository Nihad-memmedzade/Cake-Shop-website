export const isActivePath = (currentPath: string, itemPath: string) => {
  const cleanPath = currentPath.split("?")[0].split("#")[0];

  if (itemPath === "/") {
    return (
      cleanPath === "/" ||
      cleanPath === "" ||
      /^\/(az|en|ru)\/?$/.test(cleanPath)
    );
  }

  return cleanPath.includes(itemPath);
};
