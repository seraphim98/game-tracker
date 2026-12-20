import classes from './CoverArt.module.css';

interface CoverArtProps {
  name: string;
  url: string | null;
}

export function CoverArt({ name, url }: CoverArtProps) {
  if (!url) {
    return (
      <div className={classes.missing} role="img" aria-label={`${name} cover`}>
        {name.charAt(0).toUpperCase()}
      </div>
    );
  }

  const sharperUrl = url.replace('/t_cover_big/', '/t_cover_big_2x/');

  return (
    <img
      className={classes.cover}
      src={url}
      srcSet={`${url} 264w, ${sharperUrl} 528w`}
      sizes="(min-width: 1360px) 270px, (min-width: 860px) 20vw, 45vw"
      alt={`${name} cover`}
      loading="lazy"
    />
  );
}
